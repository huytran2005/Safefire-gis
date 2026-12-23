package com.gtel.pccc.auth.service;

import com.gtel.pccc.auth.dto.AuthUserResponse;
import com.gtel.pccc.auth.dto.LoginRequest;
import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.entity.User;
import com.gtel.pccc.auth.repository.UserRepository;
import com.gtel.pccc.common.audit.AuditActionTypes;
import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;

/**
 * Handles authentication, token refresh, logout revocation, and Auth audit event publishing (UC-001, UC-002).
 */
@Service
public class AuthService {

    private static final String TARGET_ENTITY_USERS = "users";

    private final UserRepository userRepository;
    private final UserAuthorityLoader authorityLoader;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenRevocationService tokenRevocationService;
    private final ApplicationEventPublisher eventPublisher;

    public AuthService(
            UserRepository userRepository,
            UserAuthorityLoader authorityLoader,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TokenRevocationService tokenRevocationService,
            ApplicationEventPublisher eventPublisher
    ) {
        this.userRepository = userRepository;
        this.authorityLoader = authorityLoader;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.tokenRevocationService = tokenRevocationService;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public LoginResponse login(LoginRequest request, String clientIp) {
        String identifier = request.usernameOrEmail().trim();

        User user = userRepository.findByUsernameIgnoreCaseOrEmailIgnoreCase(identifier, identifier)
                .orElse(null);

        if (user == null) {
            publishAuditEvent(null, AuditActionTypes.LOGIN_FAILED, null, clientIp,
                    Map.of("identifier", identifier, "reason", "USER_NOT_FOUND"));
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            publishAuditEvent(user.getId(), AuditActionTypes.LOGIN_FAILED, String.valueOf(user.getId()), clientIp,
                    Map.of("username", user.getUsername(), "reason", "INVALID_PASSWORD"));
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        if (user.isLocked()) {
            publishAuditEvent(user.getId(), AuditActionTypes.LOGIN_FAILED, String.valueOf(user.getId()), clientIp,
                    Map.of("username", user.getUsername(), "reason", "ACCOUNT_LOCKED"));
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, buildLockMessage(user.getLockReason()));
        }

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        CurrentUser currentUser = authorityLoader.toCurrentUser(user);
        LoginResponse response = issueTokenPair(currentUser);

        publishAuditEvent(user.getId(), AuditActionTypes.LOGIN_SUCCESS, String.valueOf(user.getId()), clientIp,
                Map.of("username", user.getUsername(), "roles", currentUser.roles()));

        return response;
    }

    @Transactional(readOnly = true)
    public LoginResponse refresh(RefreshTokenRequest request, String clientIp) {
        JwtClaims claims = jwtService.parseAndValidate(request.refreshToken(), JwtTokenType.REFRESH);

        if (tokenRevocationService.isRevoked(claims.tokenId())) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }

        User user = userRepository.findById(claims.userId())
                .orElseThrow(() -> new BusinessException(ErrorCode.TOKEN_INVALID));

        if (user.isLocked()) {
            tokenRevocationService.revoke(claims.tokenId(), claims.expiresAt());
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, buildLockMessage(user.getLockReason()));
        }

        // Rotate refresh token: revoke the consumed refresh token before issuing a new pair
        tokenRevocationService.revoke(claims.tokenId(), claims.expiresAt());

        CurrentUser currentUser = authorityLoader.toCurrentUser(user);
        LoginResponse response = issueTokenPair(currentUser);

        publishAuditEvent(user.getId(), AuditActionTypes.TOKEN_REFRESH, String.valueOf(user.getId()), clientIp,
                Map.of("username", user.getUsername()));

        return response;
    }

    public void logout(String accessToken, String refreshToken, CurrentUser currentUser, String clientIp) {
        revokeTokenIfValid(accessToken, JwtTokenType.ACCESS);
        revokeTokenIfValid(refreshToken, JwtTokenType.REFRESH);

        if (currentUser != null) {
            publishAuditEvent(
                    currentUser.userId(),
                    AuditActionTypes.LOGOUT,
                    String.valueOf(currentUser.userId()),
                    clientIp,
                    Map.of("username", currentUser.username())
            );
        }
    }

    private LoginResponse issueTokenPair(CurrentUser currentUser) {
        String accessToken = jwtService.generateAccessToken(currentUser);
        String refreshToken = jwtService.generateRefreshToken(currentUser);
        return LoginResponse.bearer(
                accessToken,
                refreshToken,
                jwtService.getAccessTokenExpirationSeconds(),
                AuthUserResponse.from(currentUser)
        );
    }

    private void revokeTokenIfValid(String rawToken, JwtTokenType expectedType) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }
        try {
            JwtClaims claims = jwtService.parseAndValidate(rawToken.trim(), expectedType);
            tokenRevocationService.revoke(claims.tokenId(), claims.expiresAt());
        } catch (BusinessException ignored) {
            // Token is already expired or malformed; nothing left to revoke.
        }
    }

    private void publishAuditEvent(
            Long actorUserId,
            String actionType,
            String targetId,
            String ipAddress,
            Object afterData
    ) {
        eventPublisher.publishEvent(AuditEvent.of(
                actorUserId,
                actionType,
                TARGET_ENTITY_USERS,
                targetId,
                ipAddress,
                null,
                afterData
        ));
    }

    private String buildLockMessage(String lockReason) {
        if (lockReason == null || lockReason.isBlank()) {
            return ErrorCode.ACCOUNT_LOCKED.getDefaultMessage();
        }
        return ErrorCode.ACCOUNT_LOCKED.getDefaultMessage() + ": " + lockReason;
    }
}
