package com.gtel.pccc.auth;

import com.gtel.pccc.auth.service.InMemoryTokenRevocationService;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;

class InMemoryTokenRevocationServiceTest {

    private final InMemoryTokenRevocationService service = new InMemoryTokenRevocationService();

    @Test
    void revokedTokenIsDetectedUntilExpiry() {
        service.revoke("jti-active", Instant.now().plusSeconds(60));

        assertThat(service.isRevoked("jti-active")).isTrue();
        assertThat(service.isRevoked("jti-other")).isFalse();
    }

    @Test
    void alreadyExpiredTokenIsNotRetained() {
        service.revoke("jti-expired", Instant.now().minusSeconds(5));

        assertThat(service.isRevoked("jti-expired")).isFalse();
    }
}
