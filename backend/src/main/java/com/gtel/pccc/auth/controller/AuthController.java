package com.gtel.pccc.auth.controller;

import com.gtel.pccc.auth.dto.AuthUserResponse;
import com.gtel.pccc.auth.dto.LoginRequest;
import com.gtel.pccc.auth.dto.LoginResponse;
import com.gtel.pccc.auth.dto.LogoutRequest;
import com.gtel.pccc.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.auth.service.AuthService;
import com.gtel.pccc.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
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
@Tag(name = "Authentication", description = "Đăng nhập, làm mới token và đăng xuất")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập bằng username hoặc email",
            description = "Trả về accessToken, refreshToken và thông tin người dùng.")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok("Login successful", authService.login(request));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Làm mới cặp token",
            description = "Gửi refreshToken mới nhất. Token cũ chỉ được dùng một lần và bị thu hồi sau khi thành công.")
    public ApiResponse<LoginResponse> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        return ApiResponse.ok("Token refreshed", authService.refresh(request));
    }

    @PostMapping("/logout")
    @Operation(summary = "Đăng xuất",
            description = "Thu hồi access token. Gửi thêm refreshToken mới nhất để thu hồi cả refresh token.")
    @SecurityRequirement(name = "bearerAuth")
    public ApiResponse<Void> logout(@RequestBody(required = false) LogoutRequest request,
                                    @Parameter(hidden = true) Authentication authentication) {
        authService.logout((String) authentication.getCredentials(), request == null ? null : request.refreshToken());
        return ApiResponse.ok("Logout successful", null);
    }

    @GetMapping("/me")
    @Operation(summary = "Xem thông tin người dùng hiện tại")
    @SecurityRequirement(name = "bearerAuth")
    public ApiResponse<AuthUserResponse> me(
            @Parameter(hidden = true) @AuthenticationPrincipal AuthUserResponse user) {
        return ApiResponse.ok(user);
    }
}
