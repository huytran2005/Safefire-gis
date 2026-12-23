package com.gtel.pccc.auth;

import com.gtel.pccc.auth.config.JwtProperties;
import com.gtel.pccc.auth.dto.LoginRequest;
import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.entity.User;
import com.gtel.pccc.auth.repository.UserRepository;
import com.gtel.pccc.auth.service.AuthService;
import com.gtel.pccc.auth.service.InMemoryTokenRevocationService;
import com.gtel.pccc.auth.service.JwtClaims;
import com.gtel.pccc.auth.service.JwtService;
import com.gtel.pccc.auth.service.JwtTokenType;
import com.gtel.pccc.auth.service.UserAuthorityLoader;
import com.gtel.pccc.common.audit.AuditActionTypes;
import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.enums.UserAccountStatus;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionGrant;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Constructor;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserAuthorityLoader authorityLoader;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private PasswordEncoder passwordEncoder;
    private JwtService jwtService;
    private InMemoryTokenRevocationService revocationService;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder(10);
        jwtService = new JwtService(new JwtProperties(
                "unit-test-jwt-secret-key-must-be-at-least-32-bytes-long",
                900_000L,
                604_800_000L,
                "safefire-test"
        ));
        revocationService = new InMemoryTokenRevocationService();
        authService = new AuthService(
                userRepository,
                authorityLoader,
                passwordEncoder,
                jwtService,
                revocationService,
                eventPublisher
        );
    }

    @Test
    void login_activeUserWithValidPassword_returnsTokensAndPublishesAuditEvent() throws Exception {
        User user = createUser(1L, "admin_demo", "admin@safefire.dev", "admin123@", UserAccountStatus.ACTIVE, null);
        CurrentUser currentUser = createCurrentUser(user, Set.of("ADMIN"));

        when(userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase("admin_demo", "admin_demo"))
                .thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
        when(authorityLoader.toCurrentUser(user)).thenReturn(currentUser);

        LoginResponse response = authService.login(new LoginRequest("admin_demo", "admin123@"), "127.0.0.1");

        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.accessToken()).isNotBlank();
        assertThat(response.refreshToken()).isNotBlank();
        assertThat(response.user().username()).isEqualTo("admin_demo");
        assertThat(response.user().roles()).containsExactly("ADMIN");
        assertThat(user.getLastLoginAt()).isNotNull();

        ArgumentCaptor<AuditEvent> captor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());
        AuditEvent event = captor.getValue();
        assertThat(event.actorUserId()).isEqualTo(1L);
        assertThat(event.actionType()).isEqualTo(AuditActionTypes.LOGIN_SUCCESS);
        assertThat(event.ipAddress()).isEqualTo("127.0.0.1");
        assertThat(event.afterData().toString()).doesNotContain("admin123@");
    }

    @Test
    void login_wrongPassword_throwsUnauthorizedAndPublishesLoginFailed() throws Exception {
        User user = createUser(1L, "admin_demo", "admin@safefire.dev", "admin123@", UserAccountStatus.ACTIVE, null);
        when(userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase("admin_demo", "admin_demo"))
                .thenReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(new LoginRequest("admin_demo", "wrongpass"), "127.0.0.1"))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.INVALID_CREDENTIALS);

        ArgumentCaptor<AuditEvent> captor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());
        assertThat(captor.getValue().actionType()).isEqualTo(AuditActionTypes.LOGIN_FAILED);
        assertThat(captor.getValue().actorUserId()).isEqualTo(1L);
    }

    @Test
    void login_lockedAccount_throwsForbiddenWithLockReason() throws Exception {
        User user = createUser(2L, "locked_user", "locked@safefire.dev", "admin123@", UserAccountStatus.LOCKED, "Vi phạm nội quy");
        when(userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase("locked_user", "locked_user"))
                .thenReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(new LoginRequest("locked_user", "admin123@"), "10.0.0.1"))
                .isInstanceOf(BusinessException.class)
                .satisfies(ex -> {
                    BusinessException be = (BusinessException) ex;
                    assertThat(be.getErrorCode()).isEqualTo(ErrorCode.ACCOUNT_LOCKED);
                    assertThat(be.getMessage()).contains("Vi phạm nội quy");
                });

        ArgumentCaptor<AuditEvent> captor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());
        assertThat(captor.getValue().actionType()).isEqualTo(AuditActionTypes.LOGIN_FAILED);
    }

    @Test
    void refresh_rotatesRefreshTokenAndRejectsReuse() throws Exception {
        User user = createUser(1L, "admin_demo", "admin@safefire.dev", "admin123@", UserAccountStatus.ACTIVE, null);
        CurrentUser currentUser = createCurrentUser(user, Set.of("ADMIN"));
        String oldRefreshToken = jwtService.generateRefreshToken(currentUser);

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(authorityLoader.toCurrentUser(user)).thenReturn(currentUser);

        LoginResponse refreshed = authService.refresh(new RefreshTokenRequest(oldRefreshToken), "127.0.0.1");

        assertThat(refreshed.accessToken()).isNotBlank();
        assertThat(refreshed.refreshToken()).isNotEqualTo(oldRefreshToken);

        assertThatThrownBy(() -> authService.refresh(new RefreshTokenRequest(oldRefreshToken), "127.0.0.1"))
                .isInstanceOf(BusinessException.class)
                .extracting(ex -> ((BusinessException) ex).getErrorCode())
                .isEqualTo(ErrorCode.TOKEN_INVALID);
    }

    @Test
    void logout_revokesBothTokensAndPublishesLogoutAuditEvent() throws Exception {
        User user = createUser(3L, "inspector_demo", "inspector@safefire.dev", "admin123@", UserAccountStatus.ACTIVE, null);
        CurrentUser currentUser = createCurrentUser(user, Set.of("INSPECTOR"));

        String accessToken = jwtService.generateAccessToken(currentUser);
        String refreshToken = jwtService.generateRefreshToken(currentUser);
        JwtClaims accessClaims = jwtService.parseAndValidate(accessToken, JwtTokenType.ACCESS);
        JwtClaims refreshClaims = jwtService.parseAndValidate(refreshToken, JwtTokenType.REFRESH);

        authService.logout(accessToken, refreshToken, currentUser, "192.168.1.10");

        assertThat(revocationService.isRevoked(accessClaims.tokenId())).isTrue();
        assertThat(revocationService.isRevoked(refreshClaims.tokenId())).isTrue();

        ArgumentCaptor<AuditEvent> captor = ArgumentCaptor.forClass(AuditEvent.class);
        verify(eventPublisher).publishEvent(captor.capture());
        AuditEvent event = captor.getValue();
        assertThat(event.actionType()).isEqualTo(AuditActionTypes.LOGOUT);
        assertThat(event.actorUserId()).isEqualTo(3L);
        assertThat(event.ipAddress()).isEqualTo("192.168.1.10");
    }

    private User createUser(
            Long id,
            String username,
            String email,
            String rawPassword,
            UserAccountStatus status,
            String lockReason
    ) throws Exception {
        Constructor<User> ctor = User.class.getDeclaredConstructor();
        ctor.setAccessible(true);
        User user = ctor.newInstance();
        ReflectionTestUtils.setField(user, "id", id);
        ReflectionTestUtils.setField(user, "username", username);
        ReflectionTestUtils.setField(user, "email", email);
        ReflectionTestUtils.setField(user, "passwordHash", passwordEncoder.encode(rawPassword));
        ReflectionTestUtils.setField(user, "fullName", "Test User");
        ReflectionTestUtils.setField(user, "organizationId", 1L);
        ReflectionTestUtils.setField(user, "assignedAreaId", 2L);
        ReflectionTestUtils.setField(user, "accountStatus", status);
        ReflectionTestUtils.setField(user, "lockReason", lockReason);
        return user;
    }

    private CurrentUser createCurrentUser(User user, Set<String> roles) {
        return new CurrentUser(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                roles,
                Map.of("dashboard_view", new PermissionGrant(true, false, false, false, false, false)),
                user.getOrganizationId(),
                user.getAssignedAreaId()
        );
    }
}
