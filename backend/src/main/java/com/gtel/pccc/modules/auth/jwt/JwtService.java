package com.gtel.pccc.modules.auth.jwt;

import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.modules.auth.config.JwtProperties;
import com.gtel.pccc.modules.auth.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Collection;
import java.util.Date;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Generates and verifies HMAC-SHA256 JWT Access Tokens and Refresh Tokens (UC-001, UC-002, FT-01).
 */
@Service
public class JwtService {

    private static final String CLAIM_USERNAME = "username";
    private static final String CLAIM_ROLES = "roles";
    private static final String CLAIM_TOKEN_TYPE = "type";

    private final JwtProperties properties;
    private final SecretKey signingKey;

    public JwtService(JwtProperties properties) {
        this.properties = properties;
        this.signingKey = buildSigningKey(properties.secret());
    }

    public String generateAccessToken(User user, Set<String> roles) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(properties.accessTokenExpirationMs());

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(properties.issuer())
                .subject(String.valueOf(user.getId()))
                .claim(CLAIM_USERNAME, user.getUsername())
                .claim(CLAIM_ROLES, roles == null ? Set.of() : roles)
                .claim(CLAIM_TOKEN_TYPE, JwtTokenType.ACCESS.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    public String generateRefreshToken(User user) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(properties.refreshTokenExpirationMs());

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(properties.issuer())
                .subject(String.valueOf(user.getId()))
                .claim(CLAIM_USERNAME, user.getUsername())
                .claim(CLAIM_TOKEN_TYPE, JwtTokenType.REFRESH.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    public JwtClaims parseAndValidate(String token, JwtTokenType expectedType) {
        if (token == null || token.isBlank()) {
            throw new BusinessException(errorCodeForInvalid(expectedType));
        }

        Claims claims;
        try {
            claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .requireIssuer(properties.issuer())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException ex) {
            ErrorCode code = expectedType == JwtTokenType.REFRESH
                    ? ErrorCode.REFRESH_TOKEN_INVALID
                    : ErrorCode.TOKEN_EXPIRED;
            throw new BusinessException(code);
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BusinessException(errorCodeForInvalid(expectedType));
        }

        String rawType = claims.get(CLAIM_TOKEN_TYPE, String.class);
        if (rawType == null || !expectedType.name().equals(rawType)) {
            throw new BusinessException(errorCodeForInvalid(expectedType));
        }

        Long userId = parseUserId(claims.getSubject(), expectedType);
        String jti = claims.getId();
        if (jti == null || jti.isBlank()) {
            throw new BusinessException(errorCodeForInvalid(expectedType));
        }

        Set<String> roles = extractRoles(claims.get(CLAIM_ROLES));
        return new JwtClaims(
                userId,
                jti,
                claims.get(CLAIM_USERNAME, String.class),
                roles,
                expectedType,
                claims.getIssuedAt() != null ? claims.getIssuedAt().toInstant() : null,
                claims.getExpiration() != null ? claims.getExpiration().toInstant() : null
        );
    }

    public long getAccessTokenExpirationSeconds() {
        return properties.accessTokenExpirationMs() / 1000L;
    }

    public long getRefreshTokenExpirationSeconds() {
        return properties.refreshTokenExpirationMs() / 1000L;
    }

    private ErrorCode errorCodeForInvalid(JwtTokenType expectedType) {
        return expectedType == JwtTokenType.REFRESH
                ? ErrorCode.REFRESH_TOKEN_INVALID
                : ErrorCode.INVALID_TOKEN;
    }

    private Long parseUserId(String subject, JwtTokenType expectedType) {
        try {
            return Long.valueOf(subject);
        } catch (NumberFormatException ex) {
            throw new BusinessException(errorCodeForInvalid(expectedType));
        }
    }

    private Set<String> extractRoles(Object rawRoles) {
        if (rawRoles instanceof Collection<?> collection) {
            return collection.stream()
                    .filter(String.class::isInstance)
                    .map(String.class::cast)
                    .collect(Collectors.toUnmodifiableSet());
        }
        return Set.of();
    }

    private SecretKey buildSigningKey(String secret) {
        byte[] keyBytes;
        try {
            keyBytes = Decoders.BASE64.decode(secret);
        } catch (IllegalArgumentException ex) {
            keyBytes = secret.getBytes(StandardCharsets.UTF_8);
        }
        if (keyBytes.length < 32) {
            throw new IllegalArgumentException("app.jwt.secret must be at least 256 bits (32 bytes)");
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
