package com.gtel.pccc.common.controller;

import com.gtel.pccc.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Health", description = "Trạng thái hoạt động của backend")
public class HealthController {

    @GetMapping("/health")
    @Operation(summary = "Kiểm tra backend đang chạy")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok("Service is running", Map.of(
                "status", "UP",
                "service", "safefire-backend"
        ));
    }
}
