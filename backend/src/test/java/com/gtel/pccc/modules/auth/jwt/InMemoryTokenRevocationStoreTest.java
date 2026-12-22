package com.gtel.pccc.modules.auth.jwt;

import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class InMemoryTokenRevocationStoreTest {

    @Test
    void revokeAndCheckToken_returnsTrueWhileUnexpired() {
        InMemoryTokenRevocationStore store = new InMemoryTokenRevocationStore();

        store.revoke("jti-active", Instant.now().plusSeconds(60));

        assertThat(store.isRevoked("jti-active")).isTrue();
        assertThat(store.isRevoked("jti-unknown")).isFalse();
    }

    @Test
    void expiredRevocationEntry_isIgnoredAndPurged() {
        InMemoryTokenRevocationStore store = new InMemoryTokenRevocationStore();

        store.revoke("jti-expired", Instant.now().minusSeconds(5));
        store.purgeExpiredEntries();

        assertThat(store.isRevoked("jti-expired")).isFalse();
    }
}
