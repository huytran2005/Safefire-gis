package com.gtel.pccc.auth.service;

import com.gtel.pccc.auth.config.JwtProperties;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Collection;
import java.util.Date;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Issues and validates signed HS256 JWT Access and Refresh tokens.
 */
@Service
public class JwtService {

    private static final String CLAIM_USERNAME = "username";
    private static final String CLAIM_ROLES = "roles";
    private static final String CLAIM_TYPE = "type";

    private final JwtProperties properties;
    private final SecretKey signingKey;

    public JwtService(JwtProperties properties) {
        this.properties = properties;
        byte[] keyBytes = properties.secret().getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            throw new IllegalStateException("app.jwt.secret must be at least 32 bytes for HS256");
        }
        this.signingKey = Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateAccessToken(CurrentUser user) {
        return buildToken(user, JwtTokenType.ACCESS, properties.accessTokenExpirationMs());
    }

    public String generateRefreshToken(CurrentUser user) {
        return buildToken(user, JwtTokenType.REFRESH, properties.refreshTokenExpirationMs());
    }

    public long getAccessTokenExpirationSeconds() {
        return properties.accessTokenExpirationMs() / 1000L;
    }

    public JwtClaims parseAndValidate(String token, JwtTokenType expectedType) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .requireIssuer(properties.issuer())
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String typeClaim = claims.get(CLAIM_TYPE, String.class);
            JwtTokenType actualType = parseTokenType(typeClaim);
            if (actualType != expectedType) {
                throw new BusinessException(ErrorCode.TOKEN_INVALID, "Unexpected token type");
            }

            Long userId = parseUserId(claims.getSubject());
            String username = claims.get(CLAIM_USERNAME, String.class);
            String tokenId = claims.getId();
            if (username == null || username.isBlank() || tokenId == null || tokenId.isBlank()) {
                throw new BusinessException(ErrorCode.TOKEN_INVALID);
            }

            Set<String> roles = extractRoles(claims.get(CLAIM_ROLES));
            Instant expiresAt = claims.getExpiration().toInstant();

            return new JwtClaims(userId, username, tokenId, actualType, Set.copyOf(roles), expiresAt);
        } catch (ExpiredJwtException ex) {
            throw new BusinessException(ErrorCode.TOKEN_EXPIRED);
        } catch (BusinessException ex) {
            throw ex;
        } catch (JwtException | IllegalArgumentException ex) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
    }

    private String buildToken(CurrentUser user, JwtTokenType type, long expirationMs) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(expirationMs);

        return Jwts.builder()
                .id(UUID.randomUUID().toString())
                .issuer(properties.issuer())
                .subject(String.valueOf(user.userId()))
                .claim(CLAIM_USERNAME, user.username())
                .claim(CLAIM_ROLES, user.roles())
                .claim(CLAIM_TYPE, type.name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry))
                .signWith(signingKey)
                .compact();
    }

    private JwtTokenType parseTokenType(String value) {
        if (value == null) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
        try {
            return JwtTokenType.valueOf(value);
        } catch (IllegalArgumentException ex) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
    }

    private Long parseUserId(String subject) {
        if (subject == null || subject.isBlank()) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
        try {
            return Long.parseLong(subject);
        } catch (NumberFormatException ex) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
    }

    private Set<String> extractRoles(Object rawRoles) {
        Set<String> roles = new LinkedHashSet<>();
        if (rawRoles instanceof Collection<?> collection) {
            for (Object item : collection) {
                if (item != null) {
                    roles.add(item.toString());
                }
            }
        }
        return roles;
    }
}
