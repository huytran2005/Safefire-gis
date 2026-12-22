package com.gtel.pccc.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Shared OpenAPI 3 / Swagger UI configuration for SafeFire GIS backend APIs.
 * Defines the global JWT Bearer authentication scheme ("bearerAuth") for secured endpoints.
 */
@Configuration
public class OpenApiConfig {

    public static final String SECURITY_SCHEME_NAME = "bearerAuth";

    @Bean
    public OpenAPI safeFireOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("SafeFire GIS API")
                        .version("v1")
                        .description("Hệ thống quản lý cơ sở thuộc diện kiểm tra PCCC & Bản đồ số GIS (Đề tài G1.8)"))
                .components(new Components()
                        .addSecuritySchemes(SECURITY_SCHEME_NAME, new SecurityScheme()
                                .name(SECURITY_SCHEME_NAME)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Nhập JWT Access Token (không cần gõ tiền tố Bearer)")));
    }
}
