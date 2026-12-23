package com.gtel.pccc.auth;

import com.gtel.pccc.auth.config.JwtProperties;
import com.gtel.pccc.auth.service.JwtClaims;
import com.gtel.pccc.auth.service.JwtService;
import com.gtel.pccc.auth.service.JwtTokenType;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String TEST_SECRET =
            "unit-test-jwt-secret-key-must-be-at-least-32-bytes-long";

    private JwtService jwtService;
    private CurrentUser sampleUser;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties(TEST_SECRET, 60_000L, 300_000L, "safefire-test");
        jwtService = new JwtService(properties);
        sampleUser = new CurrentUser(
                10L,
                "inspector_demo",
                "inspector@safefire.dev",
                "Inspector Demo",
                Set.of("INSPECTOR"),
                Map.of(),
                1L,
                2L
        );
    }

    @Test
    void generateAndParseAccessToken_succeeds() {
        String token = jwtService.generateAccessToken(sampleUser);

        JwtClaims claims = jwtService.parseAndValidate(token, JwtTokenType.ACCESS);

        assertThat(claims.userId()).isEqualTo(10L);
        assertThat(claims.username()).isEqualTo("inspector_demo");
        assertThat(claims.tokenType()).isEqualTo(JwtTokenType.ACCESS);
        assertThat(claims.roles()).containsExactly("INSPECTOR");
        assertThat(claims.tokenId()).isNotBlank();
    }

    @Test
    void parseAccessTokenAsRefreshToken_throwsTokenInvalid() {
        String accessToken = jwtService.generateAccessToken(sampleUser);

        assertThatThrownBy(() -> jwtService.parseAndValidate(accessToken, JwtTokenType.REFRESH))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.TOKEN_INVALID);
    }

    @Test
    void parseMalformedToken_throwsTokenInvalid() {
        assertThatThrownBy(() -> jwtService.parseAndValidate("not.a.valid.jwt", JwtTokenType.ACCESS))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.TOKEN_INVALID);
    }

    @Test
    void parseExpiredToken_throwsTokenExpired() throws InterruptedException {
        JwtProperties shortLived = new JwtProperties(TEST_SECRET, 1L, 1L, "safefire-test");
        JwtService shortLivedService = new JwtService(shortLived);

        String token = shortLivedService.generateAccessToken(sampleUser);
        Thread.sleep(20L);

        assertThatThrownBy(() -> shortLivedService.parseAndValidate(token, JwtTokenType.ACCESS))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.TOKEN_EXPIRED);
    }
}
