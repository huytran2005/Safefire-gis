package com.gtel.pccc.modules.auth.service;

import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.UserAuthorityLoader;
import com.gtel.pccc.modules.auth.dto.LoginRequest;
import com.gtel.pccc.modules.auth.dto.LoginResponse;
import com.gtel.pccc.modules.auth.dto.LogoutRequest;
import com.gtel.pccc.modules.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.modules.auth.dto.TokenRefreshResponse;
import com.gtel.pccc.modules.auth.dto.UserProfileResponse;
import com.gtel.pccc.modules.auth.entity.User;
import com.gtel.pccc.modules.auth.jwt.JwtClaims;
import com.gtel.pccc.modules.auth.jwt.JwtService;
import com.gtel.pccc.modules.auth.jwt.JwtTokenType;
import com.gtel.pccc.modules.auth.jwt.TokenRevocationStore;
import com.gtel.pccc.modules.auth.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Core authentication workflows: Login (UC-001), Token Refresh & Logout (UC-002),
 * and AuditEvent publication (UC-004).
 */
@Service
public class AuthService {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final String TARGET_ENTITY_USERS = "users";
    private static final String ACTION_LOGIN_SUCCESS = "LOGIN_SUCCESS";
    private static final String ACTION_LOGIN_FAILED = "LOGIN_FAILED";
    private static final String ACTION_LOGOUT = "LOGOUT";

    private final UserRepository userRepository;
    private final UserAuthorityLoader userAuthorityLoader;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenRevocationStore tokenRevocationStore;
    private final ApplicationEventPublisher eventPublisher;

    public AuthService(
            UserRepository userRepository,
            UserAuthorityLoader userAuthorityLoader,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenRevocationStore tokenRevocationStore,
            ApplicationEventPublisher eventPublisher
    ) {
        this.userRepository = userRepository;
        this.userAuthorityLoader = userAuthorityLoader;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.tokenRevocationStore = tokenRevocationStore;
        this.eventPublisher = eventPublisher;
    }

    @Transactional(noRollbackFor = BusinessException.class)
    public LoginResponse login(LoginRequest request, String clientIp) {
        String identifier = request.usernameOrEmail().trim();

        User user = userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase(identifier, identifier)
                .orElse(null);

        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            publishLoginFailed(user, identifier, ErrorCode.INVALID_CREDENTIALS.getCode(), clientIp);
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        if (user.isLocked()) {
            publishLoginFailed(user, user.getUsername(), ErrorCode.ACCOUNT_LOCKED.getCode(), clientIp);
            throw buildAccountLockedException(user);
        }

        LocalDateTime now = LocalDateTime.now();
        userRepository.updateLastLoginAt(user.getId(), now);

        UserAuthorityLoader.UserAuthorities authorities = userAuthorityLoader.loadAuthorities(user.getId());
        String accessToken = jwtService.generateAccessToken(user, authorities.roles());
        String refreshToken = jwtService.generateRefreshToken(user);

        Map<String, Object> afterData = new LinkedHashMap<>();
        afterData.put("username", user.getUsername());
        afterData.put("roles", authorities.roles());
        eventPublisher.publishEvent(new AuditEvent(
                user.getId(),
                ACTION_LOGIN_SUCCESS,
                TARGET_ENTITY_USERS,
                String.valueOf(user.getId()),
                clientIp,
                null,
                afterData
        ));

        return new LoginResponse(
                accessToken,
                refreshToken,
                LoginResponse.TOKEN_TYPE_BEARER,
                jwtService.getAccessTokenExpirationSeconds(),
                jwtService.getRefreshTokenExpirationSeconds(),
                UserProfileResponse.from(user, authorities.roles(), authorities.permissions())
        );
    }

    @Transactional(readOnly = true)
    public TokenRefreshResponse refresh(RefreshTokenRequest request) {
        JwtClaims refreshClaims = jwtService.parseAndValidate(request.refreshToken().trim(), JwtTokenType.REFRESH);

        if (tokenRevocationStore.isRevoked(refreshClaims.jti())) {
            throw new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID);
        }

        User user = userRepository.findById(refreshClaims.userId())
                .orElseThrow(() -> new BusinessException(ErrorCode.REFRESH_TOKEN_INVALID));

        if (user.isLocked()) {
            tokenRevocationStore.revoke(refreshClaims.jti(), refreshClaims.expiresAt());
            throw buildAccountLockedException(user);
        }

        // Rotate refresh token: revoke the consumed token and issue a fresh pair
        tokenRevocationStore.revoke(refreshClaims.jti(), refreshClaims.expiresAt());

        UserAuthorityLoader.UserAuthorities authorities = userAuthorityLoader.loadAuthorities(user.getId());
        String newAccessToken = jwtService.generateAccessToken(user, authorities.roles());
        String newRefreshToken = jwtService.generateRefreshToken(user);

        return new TokenRefreshResponse(
                newAccessToken,
                newRefreshToken,
                LoginResponse.TOKEN_TYPE_BEARER,
                jwtService.getAccessTokenExpirationSeconds(),
                jwtService.getRefreshTokenExpirationSeconds()
        );
    }

    public void logout(String authorizationHeader, LogoutRequest request, CurrentUser currentUser, String clientIp) {
        String accessToken = extractBearerToken(authorizationHeader);
        if (accessToken != null) {
            JwtClaims accessClaims = jwtService.parseAndValidate(accessToken, JwtTokenType.ACCESS);
            tokenRevocationStore.revoke(accessClaims.jti(), accessClaims.expiresAt());
        }

        if (request != null && request.refreshToken() != null && !request.refreshToken().isBlank()) {
            try {
                JwtClaims refreshClaims = jwtService.parseAndValidate(request.refreshToken().trim(), JwtTokenType.REFRESH);
                tokenRevocationStore.revoke(refreshClaims.jti(), refreshClaims.expiresAt());
            } catch (BusinessException ignored) {
                // Keep logout idempotent if the refresh token is already expired or malformed.
            }
        }

        if (currentUser != null) {
            eventPublisher.publishEvent(new AuditEvent(
                    currentUser.userId(),
                    ACTION_LOGOUT,
                    TARGET_ENTITY_USERS,
                    String.valueOf(currentUser.userId()),
                    clientIp,
                    null,
                    Map.of("username", currentUser.username())
            ));
        }
    }

    private void publishLoginFailed(User user, String identifier, String reason, String clientIp) {
        Map<String, Object> afterData = new LinkedHashMap<>();
        afterData.put("identifier", identifier);
        afterData.put("reason", reason);

        eventPublisher.publishEvent(new AuditEvent(
                user != null ? user.getId() : null,
                ACTION_LOGIN_FAILED,
                TARGET_ENTITY_USERS,
                user != null ? String.valueOf(user.getId()) : null,
                clientIp,
                null,
                afterData
        ));
    }

    private BusinessException buildAccountLockedException(User user) {
        String lockReason = user.getLockReason();
        if (lockReason != null && !lockReason.isBlank()) {
            return new BusinessException(
                    ErrorCode.ACCOUNT_LOCKED,
                    ErrorCode.ACCOUNT_LOCKED.getDefaultMessage() + ": " + lockReason,
                    Map.of("lockReason", lockReason)
            );
        }
        return new BusinessException(ErrorCode.ACCOUNT_LOCKED);
    }

    private String extractBearerToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith(BEARER_PREFIX)) {
            return null;
        }
        String token = authorizationHeader.substring(BEARER_PREFIX.length()).trim();
        return token.isEmpty() ? null : token;
    }
}
