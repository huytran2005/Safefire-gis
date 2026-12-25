package com.gtel.pccc.common.audit.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class AuditDataSanitizerTest {

    private AuditDataSanitizer sanitizer;

    @BeforeEach
    void setUp() {

        sanitizer = new AuditDataSanitizer(
                JsonMapper.builder().build()
        );
    }

    @Test
    void sanitize_passwordAndTokens_masksSensitiveFields() {

        Map<String, Object> input = Map.of(
                "username", "admin",
                "password", "123456",
                "accessToken", "access-secret",
                "refreshToken", "refresh-secret",
                "fullName", "Nguyen Van A"
        );

        JsonNode result = sanitizer.sanitize(input);

        assertThat(result.get("username").asString())
                .isEqualTo("admin");

        assertThat(result.get("password").asString())
                .isEqualTo("[REDACTED]");

        assertThat(result.get("accessToken").asString())
                .isEqualTo("[REDACTED]");

        assertThat(result.get("refreshToken").asString())
                .isEqualTo("[REDACTED]");

        assertThat(result.get("fullName").asString())
                .isEqualTo("Nguyen Van A");
    }

    @Test
    void sanitize_nestedSensitiveFields_masksFieldsRecursively() {

        Map<String, Object> input = Map.of(
                "user",
                Map.of(
                        "username", "admin",
                        "passwordHash", "hash-secret"
                ),
                "session",
                Map.of(
                        "refresh_token", "token-secret"
                )
        );

        JsonNode result = sanitizer.sanitize(input);

        assertThat(
                result.get("user")
                        .get("passwordHash")
                        .asString()
        ).isEqualTo("[REDACTED]");

        assertThat(
                result.get("session")
                        .get("refresh_token")
                        .asString()
        ).isEqualTo("[REDACTED]");
    }

    @Test
    void sanitize_null_returnsNull() {

        JsonNode result = sanitizer.sanitize(null);

        assertThat(result).isNull();
    }
}