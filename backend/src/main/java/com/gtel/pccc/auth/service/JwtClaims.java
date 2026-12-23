package com.gtel.pccc.auth.service;

import java.time.Instant;
import java.util.Set;

/**
 * Validated claims extracted from a signed JWT.
 */
public record JwtClaims(
        Long userId,
        String username,
        String tokenId,
        JwtTokenType tokenType,
        Set<String> roles,
        Instant expiresAt
) {
}
