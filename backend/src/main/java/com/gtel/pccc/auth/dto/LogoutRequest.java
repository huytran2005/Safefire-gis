package com.gtel.pccc.auth.dto;

/**
 * Optional request body for {@code POST /api/v1/auth/logout}.
 * Clients should pass their refresh token so both Access and Refresh tokens are revoked together.
 */
public record LogoutRequest(
        String refreshToken
) {
}
