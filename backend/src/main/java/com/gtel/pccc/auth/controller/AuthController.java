package com.gtel.pccc.auth.controller;

import com.gtel.pccc.auth.dto.AuthUserResponse;
import com.gtel.pccc.auth.dto.LoginRequest;
import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.LogoutRequest;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.service.AuthService;
import com.gtel.pccc.auth.util.ClientIpResolver;
import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.response.ApiResponse;
import com.gtel.pccc.common.security.CurrentUser;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private static final String BEARER_PREFIX = "Bearer ";

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = ClientIpResolver.resolve(httpRequest);
        LoginResponse response = authService.login(request, clientIp);
        return ApiResponse.ok("Login successful", response);
    }

    @PostMapping("/refresh")
    public ApiResponse<LoginResponse> refresh(
            @Valid @RequestBody RefreshTokenRequest request,
            HttpServletRequest httpRequest
    ) {
        String clientIp = ClientIpResolver.resolve(httpRequest);
        LoginResponse response = authService.refresh(request, clientIp);
        return ApiResponse.ok("Token refreshed", response);
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(
            @RequestBody(required = false) LogoutRequest request,
            @AuthenticationPrincipal CurrentUser currentUser,
            HttpServletRequest httpRequest
    ) {
        String accessToken = extractBearerToken(httpRequest);
        String refreshToken = request != null ? request.refreshToken() : null;
        String clientIp = ClientIpResolver.resolve(httpRequest);

        authService.logout(accessToken, refreshToken, currentUser, clientIp);
        return ApiResponse.ok("Logout successful", null);
    }

    @GetMapping("/me")
    public ApiResponse<AuthUserResponse> me(@AuthenticationPrincipal CurrentUser currentUser) {
        if (currentUser == null) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        return ApiResponse.ok(AuthUserResponse.from(currentUser));
    }

    private String extractBearerToken(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith(BEARER_PREFIX)) {
            return null;
        }
        return header.substring(BEARER_PREFIX.length()).trim();
    }
}
