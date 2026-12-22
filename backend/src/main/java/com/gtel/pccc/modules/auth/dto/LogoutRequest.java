package com.gtel.pccc.modules.auth.dto;

/**
 * Optional refreshToken sent on logout so both Access Token and Refresh Token are revoked (UC-002.3).
 */
public record LogoutRequest(
        String refreshToken
) {
}
