package com.gtel.pccc.common.audit.dto;

import tools.jackson.databind.JsonNode;

import java.time.Instant;

public record AuditLogDetailResponse(

        Long id,
        Long userId,
        String actorUsername,
        String actorFullName,
        String actionType,
        String targetEntity,
        String targetId,
        String ipAddress,
        JsonNode beforeData,
        JsonNode afterData,
        Instant createdAt

) {
}