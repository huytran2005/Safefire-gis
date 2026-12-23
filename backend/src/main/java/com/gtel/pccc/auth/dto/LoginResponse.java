package com.gtel.pccc.auth.dto;

public record LoginResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long expiresInSeconds,
        AuthUserResponse user
) {
    public static LoginResponse bearer(
            String accessToken,
            String refreshToken,
            long expiresInSeconds,
            AuthUserResponse user
    ) {
        return new LoginResponse(accessToken, refreshToken, "Bearer", expiresInSeconds, user);
    }
}
