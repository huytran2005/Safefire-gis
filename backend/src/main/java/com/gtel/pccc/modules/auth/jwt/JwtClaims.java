package com.gtel.pccc.modules.auth.jwt;

import java.time.Instant;
import java.util.Set;

/**
 * Parsed and verified JWT claims exposed to AuthService and JwtAuthenticationFilter.
 */
public record JwtClaims(
        Long userId,
        String jti,
        String username,
        Set<String> roles,
        JwtTokenType tokenType,
        Instant issuedAt,
        Instant expiresAt
) {
}
