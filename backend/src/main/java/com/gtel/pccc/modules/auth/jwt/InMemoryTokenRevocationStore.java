package com.gtel.pccc.modules.auth.jwt;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe in-memory token revocation store with periodic cleanup of expired JTIs.
 */
@Component
@ConditionalOnMissingBean(TokenRevocationStore.class)
public class InMemoryTokenRevocationStore implements TokenRevocationStore {

    private final ConcurrentHashMap<String, Instant> revokedTokens = new ConcurrentHashMap<>();

    @Override
    public void revoke(String jti, Instant expiresAt) {
        if (jti == null || jti.isBlank()) {
            return;
        }
        Instant effectiveExpiry = expiresAt != null ? expiresAt : Instant.now().plusSeconds(3600);
        if (effectiveExpiry.isAfter(Instant.now())) {
            revokedTokens.put(jti, effectiveExpiry);
        }
    }

    @Override
    public boolean isRevoked(String jti) {
        if (jti == null || jti.isBlank()) {
            return false;
        }
        Instant expiresAt = revokedTokens.get(jti);
        if (expiresAt == null) {
            return false;
        }
        if (expiresAt.isBefore(Instant.now())) {
            revokedTokens.remove(jti, expiresAt);
            return false;
        }
        return true;
    }

    @Scheduled(fixedDelayString = "${app.jwt.revocation-cleanup-interval-ms:300000}")
    public void purgeExpiredEntries() {
        Instant now = Instant.now();
        revokedTokens.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
    }
}
