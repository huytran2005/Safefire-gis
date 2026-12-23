package com.gtel.pccc.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Externalized JWT settings bound from {@code app.jwt.*}.
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
        String secret,
        long accessTokenExpirationMs,
        long refreshTokenExpirationMs,
        String issuer
) {
    private static final String DEFAULT_DEV_SECRET =
            "safefire-gis-dev-jwt-secret-key-must-be-at-least-32-bytes-long";
    private static final long DEFAULT_ACCESS_EXPIRATION_MS = 15 * 60 * 1000L;      // 15 minutes
    private static final long DEFAULT_REFRESH_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000L; // 7 days
    private static final String DEFAULT_ISSUER = "safefire-backend";

    public JwtProperties {
        if (secret == null || secret.isBlank()) {
            secret = DEFAULT_DEV_SECRET;
        }
        if (accessTokenExpirationMs <= 0) {
            accessTokenExpirationMs = DEFAULT_ACCESS_EXPIRATION_MS;
        }
        if (refreshTokenExpirationMs <= 0) {
            refreshTokenExpirationMs = DEFAULT_REFRESH_EXPIRATION_MS;
        }
        if (issuer == null || issuer.isBlank()) {
            issuer = DEFAULT_ISSUER;
        }
    }
}
