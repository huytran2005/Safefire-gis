package com.gtel.pccc.modules.auth.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Externalized JWT settings loaded from application.properties (prefix: app.jwt).
 */
@ConfigurationProperties(prefix = "app.jwt")
public record JwtProperties(
        String secret,
        String issuer,
        long accessTokenExpirationMs,
        long refreshTokenExpirationMs
) {
    public JwtProperties {
        if (secret == null || secret.isBlank()) {
            throw new IllegalArgumentException("app.jwt.secret must not be blank");
        }
        if (issuer == null || issuer.isBlank()) {
            issuer = "safefire-gis";
        }
        if (accessTokenExpirationMs <= 0) {
            accessTokenExpirationMs = 900_000L; // 15 minutes
        }
        if (refreshTokenExpirationMs <= 0) {
            refreshTokenExpirationMs = 604_800_000L; // 7 days
        }
    }
}
