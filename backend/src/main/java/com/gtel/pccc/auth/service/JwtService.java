package com.gtel.pccc.auth.service;

import com.gtel.pccc.auth.config.JwtProperties;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {
    public enum TokenType { ACCESS, REFRESH }

    public record Token(Long userId, String tokenId, Instant expiresAt) {
    }

    private final JwtProperties properties;
    private final SecretKey signingKey;
    private final JwtParser parser;
    private final Clock clock;

    @Autowired
    public JwtService(JwtProperties properties) {
        this(properties, Clock.systemUTC());
    }

    JwtService(JwtProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
        this.signingKey = Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
        this.parser = Jwts.parser().verifyWith(signingKey).requireIssuer(properties.issuer())
                .clock(() -> Date.from(clock.instant())).build();
    }

    public String generate(Long userId, TokenType type) {
        long lifetime = type == TokenType.ACCESS
                ? properties.accessTokenExpirationMs() : properties.refreshTokenExpirationMs();
        Instant now = clock.instant();
        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(properties.issuer())
                .subject(userId.toString())
                .claim("type", type.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(lifetime)))
                .signWith(signingKey)
                .compact();
    }

    public Token parse(String token, TokenType expectedType) {
        try {
            Claims claims = parser.parseSignedClaims(token).getPayload();
            if (!expectedType.name().equals(claims.get("type", String.class))
                    || claims.getId() == null || claims.getId().isBlank()
                    || claims.getExpiration() == null) {
                throw new BusinessException(ErrorCode.TOKEN_INVALID);
            }
            return new Token(Long.valueOf(claims.getSubject()), claims.getId(), claims.getExpiration().toInstant());
        } catch (ExpiredJwtException ex) {
            throw new BusinessException(ErrorCode.TOKEN_EXPIRED);
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
    }

    public long accessTokenExpirationSeconds() {
        return properties.accessTokenExpirationMs() / 1000;
    }
}
