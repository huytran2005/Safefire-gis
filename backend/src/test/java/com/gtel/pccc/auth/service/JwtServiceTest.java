package com.gtel.pccc.auth.service;

import com.gtel.pccc.auth.config.JwtProperties;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import org.junit.jupiter.api.Test;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static com.gtel.pccc.auth.service.JwtService.TokenType.ACCESS;
import static com.gtel.pccc.auth.service.JwtService.TokenType.REFRESH;
import static org.assertj.core.api.Assertions.*;

class JwtServiceTest {
    private final JwtProperties properties = new JwtProperties(
            "test-secret-for-auth-tests-at-least-32-bytes", 60_000, 300_000, "safefire-test");
    private final Instant now = Instant.parse("2026-01-01T00:00:00Z");
    private final JwtService jwt = new JwtService(properties, Clock.fixed(now, ZoneOffset.UTC));

    @Test
    void tokensRoundTripWithDistinctIdsAndConfiguredExpiration() {
        var access = jwt.parse(jwt.generate(10L, ACCESS), ACCESS);
        var refresh = jwt.parse(jwt.generate(10L, REFRESH), REFRESH);
        assertThat(access.userId()).isEqualTo(10L);
        assertThat(access.tokenId()).isNotBlank().isNotEqualTo(refresh.tokenId());
        assertThat(access.expiresAt()).isEqualTo(now.plusSeconds(60));
        assertThat(refresh.expiresAt()).isEqualTo(now.plusSeconds(300));
        assertThat(jwt.accessTokenExpirationSeconds()).isEqualTo(60);
    }

    @Test
    void accessAndRefreshTokensAreNotInterchangeable() {
        assertError(() -> jwt.parse(jwt.generate(10L, ACCESS), REFRESH), ErrorCode.TOKEN_INVALID);
        assertError(() -> jwt.parse(jwt.generate(10L, REFRESH), ACCESS), ErrorCode.TOKEN_INVALID);
    }

    @Test
    void expiredTokensReturnTokenExpiredWithoutSleeping() {
        String token = jwt.generate(10L, ACCESS);
        JwtService later = new JwtService(properties, Clock.fixed(now.plusSeconds(61), ZoneOffset.UTC));
        assertError(() -> later.parse(token, ACCESS), ErrorCode.TOKEN_EXPIRED);
    }

    @Test
    void malformedTokenReturnsTokenInvalid() {
        assertError(() -> jwt.parse("not.a.valid.jwt", ACCESS), ErrorCode.TOKEN_INVALID);
    }

    @Test
    void missingSecretAndInvalidExpirationsFailConfiguration() {
        assertThatThrownBy(() -> new JwtProperties(null, 60_000, 300_000, "test"))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("JWT_SECRET");
        assertThatThrownBy(() -> new JwtProperties(" ", 60_000, 300_000, "test"))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new JwtProperties(properties.secret(), 0, 300_000, "test"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private void assertError(org.assertj.core.api.ThrowableAssert.ThrowingCallable call, ErrorCode code) {
        assertThatThrownBy(call).isInstanceOfSatisfying(BusinessException.class,
                ex -> assertThat(ex.getErrorCode()).isEqualTo(code));
    }
}
