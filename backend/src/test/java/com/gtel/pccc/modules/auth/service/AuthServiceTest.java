package com.gtel.pccc.modules.auth.service;

import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.enums.UserAccountStatus;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionGrant;
import com.gtel.pccc.common.security.UserAuthorityLoader;
import com.gtel.pccc.modules.auth.config.JwtProperties;
import com.gtel.pccc.modules.auth.dto.LoginRequest;
import com.gtel.pccc.modules.auth.dto.LoginResponse;
import com.gtel.pccc.modules.auth.dto.LogoutRequest;
import com.gtel.pccc.modules.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.modules.auth.dto.TokenRefreshResponse;
import com.gtel.pccc.modules.auth.entity.User;
import com.gtel.pccc.modules.auth.jwt.InMemoryTokenRevocationStore;
import com.gtel.pccc.modules.auth.jwt.JwtClaims;
import com.gtel.pccc.modules.auth.jwt.JwtService;
import com.gtel.pccc.modules.auth.jwt.JwtTokenType;
import com.gtel.pccc.modules.auth.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String TEST_SECRET =
            "c2FmZWZpcmUtZ2lzLXRlc3Qtand0LXNlY3JldC1rZXktMjU2LWJpdHMtbWluaW11bQ==";

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserAuthorityLoader userAuthorityLoader;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private InMemoryTokenRevocationStore revocationStore;
    private AuthService authService;

    private User activeUser;
    private User lockedUser;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(10);
        jwtService = new JwtService(new JwtProperties(TEST_SECRET, "safefire-gis", 900_000L, 604_800_000L));
        revocationStore = new InMemoryTokenRevocationStore();
        authService = new AuthService(
                userRepository,
                userAuthorityLoader,
                passwordEncoder,
                jwtService,
                revocationStore,
                eventPublisher
        );

        String hash = passwordEncoder.encode("Secret@123");
        activeUser = new User(
                1L, "khoi.le", "khoi@pccc.gov.vn", hash, "Le Khoi",
                "0901112222", "CB-01", "Can bo", 10L, 20L,
                UserAccountStatus.ACTIVE, null, null
        );
        lockedUser = new User(
                2L, "locked.user", "locked@pccc.gov.vn", hash, "Locked User",
                null, null, null, 10L, 20L,
                UserAccountStatus.LOCKED, "Vi pham quy che", null
        );
    }

    @Test
    void login_activeUser_returnsTokensProfileAndPublishesAuditEvent() {
        PermissionGrant facilityGrant = new PermissionGrant("FACILITY", "Facility", true, true, true, false, false, false);
        when(userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase("khoi.le", "khoi.le"))
                .thenReturn(Optional.of(activeUser));
        when(userAuthorityLoader.loadAuthorities(1L))
                .thenReturn(new UserAuthorityLoader.UserAuthorities(
                        Set.of("INSPECTOR"),
                        Map.of("FACILITY", facilityGrant)
                ));

        LoginResponse response = authService.login(new LoginRequest("khoi.le", "Secret@123"), "127.0.0.1");

        assertThat(response.accessToken()).isNotBlank();
        assertThat(response.refreshToken()).isNotBlank();
        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.user().id()).isEqualTo(1L);
        assertThat(response.user().assignedAreaId()).isEqualTo(20L);
        assertThat(response.user().roles()).containsExactly("INSPECTOR");
        assertThat(response.user().permissions()).containsKey("FACILITY");

        verify(userRepository).updateLastLoginAt(eq(1L), any(LocalDateTime.class));

        ArgumentCaptor<AuditEvent> eventCaptor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        AuditEvent auditEvent = eventCaptor.getValue();
        assertThat(auditEvent.actorUserId()).isEqualTo(1L);
        assertThat(auditEvent.actionType()).isEqualTo("LOGIN_SUCCESS");
        assertThat(auditEvent.ipAddress()).isEqualTo("127.0.0.1");
        assertThat(auditEvent.afterData()).doesNotContainKeys("password", "accessToken", "refreshToken");
    }

    @Test
    void login_wrongPassword_throws401AndPublishesLoginFailed() {
        when(userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase("khoi.le", "khoi.le"))
                .thenReturn(Optional.of(activeUser));

        assertThatThrownBy(() -> authService.login(new LoginRequest("khoi.le", "WrongPass"), "10.0.0.5"))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_CREDENTIALS);

        ArgumentCaptor<AuditEvent> eventCaptor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        assertThat(eventCaptor.getValue().actionType()).isEqualTo("LOGIN_FAILED");
        assertThat(eventCaptor.getValue().actorUserId()).isEqualTo(1L);
    }

    @Test
    void login_lockedAccount_throws403WithLockReason() {
        when(userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase("locked.user", "locked.user"))
                .thenReturn(Optional.of(lockedUser));

        assertThatThrownBy(() -> authService.login(new LoginRequest("locked.user", "Secret@123"), "10.0.0.6"))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
                    assertThat(be.getMessage()).contains("Vi pham quy che");
                    assertThat(be.getDetails()).containsEntry("lockReason", "Vi pham quy che");
                });
    }

    @Test
    void refresh_rotatesTokenAndRejectsReplay() {
        String initialRefresh = jwtService.generateRefreshToken(activeUser);
        when(userRepository.findById(1L)).thenReturn(Optional.of(activeUser));
        when(userAuthorityLoader.loadAuthorities(1L))
                .thenReturn(new UserAuthorityLoader.UserAuthorities(Set.of("INSPECTOR"), Map.of()));

        TokenRefreshResponse refreshed = authService.refresh(new RefreshTokenRequest(initialRefresh));

        assertThat(refreshed.accessToken()).isNotBlank();
        assertThat(refreshed.refreshToken()).isNotBlank().isNotEqualTo(initialRefresh);

        // Replaying the old refresh token must fail with 401
        assertThatThrownBy(() -> authService.refresh(new RefreshTokenRequest(initialRefresh)))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.REFRESH_TOKEN_INVALID);
    }

    @Test
    void logout_revokesAccessAndRefreshTokensAndPublishesAuditEvent() {
        String accessToken = jwtService.generateAccessToken(activeUser, Set.of("INSPECTOR"));
        String refreshToken = jwtService.generateRefreshToken(activeUser);
        JwtClaims accessClaims = jwtService.parseAndValidate(accessToken, JwtTokenType.ACCESS);
        JwtClaims refreshClaims = jwtService.parseAndValidate(refreshToken, JwtTokenType.REFRESH);

        CurrentUser currentUser = new CurrentUser(
                1L, "khoi.le", "khoi@pccc.gov.vn", "Le Khoi",
                Set.of("INSPECTOR"), Map.of(), 10L, 20L
        );

        authService.logout("Bearer " + accessToken, new LogoutRequest(refreshToken), currentUser, "192.168.1.10");

        assertThat(revocationStore.isRevoked(accessClaims.jti())).isTrue();
        assertThat(revocationStore.isRevoked(refreshClaims.jti())).isTrue();

        ArgumentCaptor<AuditEvent> eventCaptor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(eventCaptor.capture());
        assertThat(eventCaptor.getValue().actionType()).isEqualTo("LOGOUT");
        assertThat(eventCaptor.getValue().actorUserId()).isEqualTo(1L);
    }
}
