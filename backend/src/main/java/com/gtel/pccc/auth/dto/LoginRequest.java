package com.gtel.pccc.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Username or email is required")
        @Schema(example = "admin_demo")
        String usernameOrEmail,

        @NotBlank(message = "Password is required")
        @Schema(example = "admin123@", format = "password")
        String password
) {
}
