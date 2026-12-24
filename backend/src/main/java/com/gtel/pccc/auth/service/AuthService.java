package com.gtel.pccc.auth.service;

import com.gtel.pccc.auth.dto.AuthUserResponse;
import com.gtel.pccc.auth.dto.LoginRequest;
import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.entity.User;
import com.gtel.pccc.auth.repository.TokenRevocationRepository;
import com.gtel.pccc.auth.repository.UserRepository;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

import static com.gtel.pccc.auth.service.JwtService.TokenType.ACCESS;
import static com.gtel.pccc.auth.service.JwtService.TokenType.REFRESH;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final JwtService jwt;
    private final TokenRevocationRepository revocations;

    public AuthService(UserRepository users, PasswordEncoder passwords, JwtService jwt,
                       TokenRevocationRepository revocations) {
        this.users = users;
        this.passwords = passwords;
        this.jwt = jwt;
        this.revocations = revocations;
    }

    @Transactional
    public LoginResponse login(LoginRequest request) {
        String identifier = request.usernameOrEmail().trim();
        User user = users.findByUsernameIgnoreCaseOrEmailIgnoreCase(identifier, identifier)
                .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_CREDENTIALS));
        if (!passwords.matches(request.password(), user.getPasswordHash())) {
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }
        requireActive(user);
        user.setLastLoginAt(Instant.now());
        return issueTokens(toResponse(user));
    }

    @Transactional
    public LoginResponse refresh(RefreshTokenRequest request) {
        JwtService.Token token = jwt.parse(request.refreshToken(), REFRESH);
        User user = users.findById(token.userId())
                .orElseThrow(() -> new BusinessException(ErrorCode.TOKEN_INVALID));
        requireActive(user);
        // The primary key admits one consumer, even across backend instances.
        if (!revocations.revoke(token.tokenId(), token.expiresAt())) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
        return issueTokens(toResponse(user));
    }

    @Transactional(readOnly = true)
    public AuthUserResponse authenticate(String accessToken) {
        JwtService.Token token = jwt.parse(accessToken, ACCESS);
        if (revocations.isRevoked(token.tokenId())) {
            throw new BusinessException(ErrorCode.TOKEN_INVALID);
        }
        User user = users.findById(token.userId())
                .orElseThrow(() -> new BusinessException(ErrorCode.TOKEN_INVALID));
        requireActive(user);
        return toResponse(user);
    }

    @Transactional
    public void logout(String accessToken, String refreshToken) {
        JwtService.Token access = jwt.parse(accessToken, ACCESS);
        revocations.revoke(access.tokenId(), access.expiresAt());
        if (refreshToken != null && !refreshToken.isBlank()) {
            try {
                JwtService.Token refresh = jwt.parse(refreshToken, REFRESH);
                if (refresh.userId().equals(access.userId())) {
                    revocations.revoke(refresh.tokenId(), refresh.expiresAt());
                }
            } catch (BusinessException ignored) {
                // An expired or invalid refresh token must not prevent access-token logout.
            }
        }
    }

    private LoginResponse issueTokens(AuthUserResponse user) {
        return LoginResponse.bearer(jwt.generate(user.id(), ACCESS), jwt.generate(user.id(), REFRESH),
                jwt.accessTokenExpirationSeconds(), user);
    }

    private AuthUserResponse toResponse(User user) {
        return AuthUserResponse.from(user, users.findRoleCodesByUserId(user.getId()));
    }

    private void requireActive(User user) {
        if (user.isLocked()) {
            throw new BusinessException(ErrorCode.ACCOUNT_LOCKED);
        }
    }
}
