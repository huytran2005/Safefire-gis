package com.gtel.pccc.common.response;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.Map;

/**
 * Shared Contract #3: Standardized JSON error payload across both Controllers
 * (GlobalExceptionHandler) and Security Filters (401/403 handlers).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record ErrorResponse(
        Instant timestamp,
        int status,
        String errorCode,
        String message,
        String path,
        Map<String, Object> details
) {
    public static ErrorResponse of(int status, String errorCode, String message, String path) {
        return new ErrorResponse(Instant.now(), status, errorCode, message, path, null);
    }

    public static ErrorResponse of(int status, String errorCode, String message, String path, Map<String, Object> details) {
        return new ErrorResponse(Instant.now(), status, errorCode, message, path, details);
    }
}
