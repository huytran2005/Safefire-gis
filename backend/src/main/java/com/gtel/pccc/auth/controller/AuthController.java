package com.gtel.pccc.auth.controller;

import com.gtel.pccc.auth.dto.AuthUserResponse;
import com.gtel.pccc.auth.dto.LoginRequest;
import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.LogoutRequest;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.service.AuthService;
import com.gtel.pccc.common.response.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok("Login successful", authService.login(request));
    }

    @PostMapping("/refresh")
    public ApiResponse<LoginResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ApiResponse.ok("Token refreshed", authService.refresh(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestBody(required = false) LogoutRequest request,
                                    Authentication authentication) {
        authService.logout((String) authentication.getCredentials(), request == null ? null : request.refreshToken());
        return ApiResponse.ok("Logout successful", null);
    }

    @GetMapping("/me")
    public ApiResponse<AuthUserResponse> me(@AuthenticationPrincipal AuthUserResponse user) {
        return ApiResponse.ok(user);
    }
}
