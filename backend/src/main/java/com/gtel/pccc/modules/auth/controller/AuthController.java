package com.gtel.pccc.modules.auth.controller;

import com.gtel.pccc.common.config.OpenApiConfig;
import com.gtel.pccc.common.response.ApiResponse;
import com.gtel.pccc.common.response.ErrorResponse;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.modules.auth.dto.LoginRequest;
import com.gtel.pccc.modules.auth.dto.LoginResponse;
import com.gtel.pccc.modules.auth.dto.LogoutRequest;
import com.gtel.pccc.modules.auth.dto.RefreshTokenRequest;
import com.gtel.pccc.modules.auth.dto.TokenRefreshResponse;
import com.gtel.pccc.modules.auth.dto.UserProfileResponse;
import com.gtel.pccc.modules.auth.service.AuthService;
import com.gtel.pccc.modules.auth.util.ClientIpResolver;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Authentication REST endpoints for Web and Mobile clients (UC-001, UC-002).
 */
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Auth", description = "API xác thực, cấp/làm mới JWT và đăng xuất (UC-001, UC-002)")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(
            summary = "Đăng nhập hệ thống (UC-001)",
            description = "Xác thực bằng username hoặc email và mật khẩu (BCrypt). Trả về cặp Access/Refresh Token cùng thông tin user, vai trò và quyền RBAC."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Đăng nhập thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400",
                    description = "Thiếu hoặc sai định dạng dữ liệu đầu vào",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Sai tên đăng nhập/email hoặc mật khẩu (INVALID_CREDENTIALS)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Tài khoản đã bị khóa (ACCOUNT_LOCKED kèm lockReason)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ApiResponse<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest httpRequest
    ) {
        LoginResponse response = authService.login(request, ClientIpResolver.resolve(httpRequest));
        return ApiResponse.ok("Login successful", response);
    }

    @PostMapping("/refresh")
    @Operation(
            summary = "Làm mới Access Token (UC-002.6)",
            description = "Nhận Refresh Token hợp lệ để cấp Access Token mới và xoay vòng Refresh Token."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Làm mới token thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Refresh Token hết hạn, không hợp lệ hoặc đã bị thu hồi (REFRESH_TOKEN_INVALID)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403",
                    description = "Tài khoản đã bị khóa (ACCOUNT_LOCKED)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ApiResponse<TokenRefreshResponse> refresh(
            @Valid @RequestBody RefreshTokenRequest request
    ) {
        TokenRefreshResponse response = authService.refresh(request);
        return ApiResponse.ok("Token refreshed successfully", response);
    }

    @PostMapping("/logout")
    @SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_NAME)
    @Operation(
            summary = "Đăng xuất hệ thống (UC-002)",
            description = "Vô hiệu hóa Access Token hiện tại và thu hồi Refresh Token (nếu gửi kèm) để token cũ không thể tiếp tục sử dụng."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Đăng xuất thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Chưa đăng nhập hoặc Access Token không hợp lệ/đã hết hạn",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ApiResponse<Void> logout(
            @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader,
            @RequestBody(required = false) LogoutRequest request,
            @AuthenticationPrincipal CurrentUser currentUser,
            HttpServletRequest httpRequest
    ) {
        authService.logout(authorizationHeader, request, currentUser, ClientIpResolver.resolve(httpRequest));
        return ApiResponse.ok("Logout successful", null);
    }

    @GetMapping("/me")
    @SecurityRequirement(name = OpenApiConfig.SECURITY_SCHEME_NAME)
    @Operation(
            summary = "Lấy thông tin phiên hiện tại",
            description = "Trả về thông tin CurrentUser đang xác thực từ JWT (id, username, email, fullName, organizationId, assignedAreaId, roles, permissions)."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401",
                    description = "Token thiếu, hết hạn hoặc đã bị thu hồi",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    public ApiResponse<UserProfileResponse> me(@AuthenticationPrincipal CurrentUser currentUser) {
        return ApiResponse.ok("OK", UserProfileResponse.from(currentUser));
    }
}
