package com.gtel.pccc.modules.auth.handler;

import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.response.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * Writes the exact same ErrorResponse JSON structure from Security Filters (401/403)
 * as GlobalExceptionHandler does for Controller exceptions.
 */
@Component
public class SecurityErrorResponseWriter {

    private final ObjectMapper objectMapper;

    public SecurityErrorResponseWriter(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public void write(
            HttpServletRequest request,
            HttpServletResponse response,
            ErrorCode errorCode,
            String message,
            Map<String, Object> details
    ) throws IOException {
        response.setStatus(errorCode.getStatus().value());
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);

        String resolvedMessage = (message != null && !message.isBlank())
                ? message
                : errorCode.getDefaultMessage();

        ErrorResponse body = ErrorResponse.of(
                errorCode.getStatus().value(),
                errorCode.getCode(),
                resolvedMessage,
                request.getRequestURI(),
                details
        );

        objectMapper.writeValue(response.getWriter(), body);
    }
}
