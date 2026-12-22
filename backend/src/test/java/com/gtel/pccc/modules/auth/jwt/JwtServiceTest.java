package com.gtel.pccc.modules.auth.jwt;

import com.gtel.pccc.common.enums.UserAccountStatus;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.modules.auth.config.JwtProperties;
import com.gtel.pccc.modules.auth.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String TEST_SECRET =
            "c2FmZWZpcmUtZ2lzLXRlc3Qtand0LXNlY3JldC1rZXktMjU2LWJpdHMtbWluaW11bQ==";

    private JwtService jwtService;
    private User activeUser;

    @BeforeEach
    void setUp() {
        JwtProperties properties = new JwtProperties(TEST_SECRET, "safefire-gis", 900_000L, 604_800_000L);
        jwtService = new JwtService(properties);
        activeUser = new User(
                10L,
                "inspector01",
                "inspector01@pccc.gov.vn",
                "$2a$10$hash",
                "Nguyen Van A",
                "0901234567",
                "CB-001",
                "Dai uy",
                2L,
                7L,
                UserAccountStatus.ACTIVE,
                null,
                null
        );
    }

    @Test
    void generateAndValidateAccessToken_succeeds() {
        String token = jwtService.generateAccessToken(activeUser, Set.of("INSPECTOR"));

        JwtClaims claims = jwtService.parseAndValidate(token, JwtTokenType.ACCESS);

        assertThat(claims.userId()).isEqualTo(10L);
        assertThat(claims.username()).isEqualTo("inspector01");
        assertThat(claims.roles()).containsExactly("INSPECTOR");
        assertThat(claims.tokenType()).isEqualTo(JwtTokenType.ACCESS);
        assertThat(claims.jti()).isNotBlank();
    }

    @Test
    void generateAndValidateRefreshToken_succeeds() {
        String token = jwtService.generateRefreshToken(activeUser);

        JwtClaims claims = jwtService.parseAndValidate(token, JwtTokenType.REFRESH);

        assertThat(claims.userId()).isEqualTo(10L);
        assertThat(claims.username()).isEqualTo("inspector01");
        assertThat(claims.tokenType()).isEqualTo(JwtTokenType.REFRESH);
        assertThat(claims.jti()).isNotBlank();
    }

    @Test
    void parseAccessToken_rejectsRefreshToken() {
        String refreshToken = jwtService.generateRefreshToken(activeUser);

        assertThatThrownBy(() -> jwtService.parseAndValidate(refreshToken, JwtTokenType.ACCESS))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_TOKEN);
    }

    @Test
    void parseRefreshToken_rejectsAccessToken() {
        String accessToken = jwtService.generateAccessToken(activeUser, Set.of("ADMIN"));

        assertThatThrownBy(() -> jwtService.parseAndValidate(accessToken, JwtTokenType.REFRESH))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.REFRESH_TOKEN_INVALID);
    }

    @Test
    void parseAccessToken_rejectsMalformedToken() {
        assertThatThrownBy(() -> jwtService.parseAndValidate("not.a.valid.jwt", JwtTokenType.ACCESS))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_TOKEN);
    }

    @Test
    void parseAccessToken_rejectsExpiredToken() throws InterruptedException {
        JwtProperties shortLived = new JwtProperties(TEST_SECRET, "safefire-gis", 1L, 604_800_000L);
        JwtService shortLivedJwtService = new JwtService(shortLived);

        String token = shortLivedJwtService.generateAccessToken(activeUser, Set.of("INSPECTOR"));
        Thread.sleep(20L);

        assertThatThrownBy(() -> shortLivedJwtService.parseAndValidate(token, JwtTokenType.ACCESS))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.TOKEN_EXPIRED);
    }
}
