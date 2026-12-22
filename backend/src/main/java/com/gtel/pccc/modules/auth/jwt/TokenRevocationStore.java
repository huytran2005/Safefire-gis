package com.gtel.pccc.modules.auth.jwt;

import java.time.Instant;

/**
 * Abstraction for revoking JWT sessions on logout/rotation (UC-002.3).
 * Backed by in-memory storage by default; can be swapped to Redis/DB without changing AuthService or filters.
 */
public interface TokenRevocationStore {

    void revoke(String jti, Instant expiresAt);

    boolean isRevoked(String jti);
}
