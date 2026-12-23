package com.gtel.pccc.common.audit;

import java.time.Instant;
import java.util.Objects;

/**
 * Application event published by Auth, domain modules, or background jobs (ACT-04)
 * and persisted asynchronously/synchronously into {@code audit_logs} by the Audit module.
 *
 * <p>{@code actorUserId} may be {@code null} for system-initiated actions (ACT-04) or
 * failed login attempts where the target user does not exist.
 */
public record AuditEvent(
        Long actorUserId,
        String actionType,
        String targetEntity,
        String targetId,
        String ipAddress,
        Object beforeData,
        Object afterData,
        Instant occurredAt
) {
    public AuditEvent {
        if (actionType == null || actionType.isBlank()) {
            throw new IllegalArgumentException("actionType must not be blank");
        }
        occurredAt = Objects.requireNonNullElseGet(occurredAt, Instant::now);
    }

    public static AuditEvent of(
            Long actorUserId,
            String actionType,
            String targetEntity,
            String targetId,
            String ipAddress,
            Object beforeData,
            Object afterData
    ) {
        return new AuditEvent(
                actorUserId,
                actionType,
                targetEntity,
                targetId,
                ipAddress,
                beforeData,
                afterData,
                Instant.now()
        );
    }

    public static AuditEvent system(
            String actionType,
            String targetEntity,
            String targetId,
            Object beforeData,
            Object afterData
    ) {
        return of(null, actionType, targetEntity, targetId, null, beforeData, afterData);
    }
}
