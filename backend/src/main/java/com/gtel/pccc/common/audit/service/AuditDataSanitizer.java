package com.gtel.pccc.common.audit.service;

import org.springframework.stereotype.Component;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

import java.util.Locale;
import java.util.Map;

@Component
public class AuditDataSanitizer {

    private static final String REDACTED = "[REDACTED]";

    private final ObjectMapper objectMapper;

    public AuditDataSanitizer(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public JsonNode sanitize(Object data) {

        if (data == null) {
            return null;
        }

        JsonNode node = objectMapper.valueToTree(data);

        return sanitizeNode(node);
    }

    private JsonNode sanitizeNode(JsonNode node) {

        if (node == null || node.isNull()) {
            return node;
        }

        if (node.isObject()) {

            ObjectNode sanitized = objectMapper.createObjectNode();

            for (Map.Entry<String, JsonNode> entry
                    : node.properties()) {

                String fieldName = entry.getKey();

                if (isSensitiveField(fieldName)) {

                    sanitized.put(fieldName, REDACTED);

                } else {

                    sanitized.set(
                            fieldName,
                            sanitizeNode(entry.getValue())
                    );
                }
            }

            return sanitized;
        }

        if (node.isArray()) {

            ArrayNode sanitized = objectMapper.createArrayNode();

            for (JsonNode item : node) {
                sanitized.add(sanitizeNode(item));
            }

            return sanitized;
        }

        return node.deepCopy();
    }

    private boolean isSensitiveField(String fieldName) {

        if (fieldName == null) {
            return false;
        }

        String normalized = fieldName
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]", "");

        return normalized.contains("password")
                || normalized.contains("passwd")
                || normalized.contains("token")
                || normalized.contains("secret")
                || normalized.contains("credential")
                || normalized.contains("authorization")
                || normalized.contains("apikey")
                || normalized.contains("privatekey")
                || normalized.contains("cookie");
    }
}