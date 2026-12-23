package com.gtel.pccc.auth.service;

import java.time.Instant;

/**
 * Abstraction for revoking JWT IDs ({@code jti}) on logout or token rotation.
 * Can be backed by in-memory storage, Redis, or a database table without changing callers.
 */
public interface TokenRevocationService {

    void revoke(String tokenId, Instant expiresAt);

    boolean isRevoked(String tokenId);
}
