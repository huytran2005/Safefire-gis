package com.gtel.pccc.common.audit.dto;

import com.gtel.pccc.common.audit.repository.AuditLogListProjection;

import java.time.Instant;

public record AuditLogListResponse(

        Long id,
        Long userId,
        String actorUsername,
        String actorFullName,
        String actionType,
        String targetEntity,
        String targetId,
        String ipAddress,
        Instant createdAt

) {

    public static AuditLogListResponse from(
            AuditLogListProjection projection
    ) {
        return new AuditLogListResponse(
                projection.getId(),
                projection.getUserId(),
                projection.getActorUsername(),
                projection.getActorFullName(),
                projection.getActionType(),
                projection.getTargetEntity(),
                projection.getTargetId(),
                projection.getIpAddress(),
                projection.getCreatedAt()
        );
    }
}