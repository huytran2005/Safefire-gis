package com.gtel.pccc.modules.auth.dto;

public record LoginResponse(
        String accessToken,
        String refreshToken,
        String tokenType,
        long accessTokenExpiresIn,
        long refreshTokenExpiresIn,
        UserProfileResponse user
) {
    public static final String TOKEN_TYPE_BEARER = "Bearer";
}
