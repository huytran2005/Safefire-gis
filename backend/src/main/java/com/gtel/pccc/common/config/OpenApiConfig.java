package com.gtel.pccc.common.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(info = @Info(
        title = "SafeFire GIS API",
        version = "v1",
        description = "Tài liệu API SafeFire GIS. Đăng nhập để lấy accessToken, sau đó dùng Authorize để gọi API cần xác thực."
))
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT",
        description = "Dán accessToken từ API login, không thêm tiền tố Bearer."
)
public class OpenApiConfig {
}
