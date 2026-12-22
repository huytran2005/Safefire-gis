package com.gtel.pccc.common.audit;

import java.util.Map;

/**
 * Shared Contract #2: Application event emitted by Auth (and background tasks ACT-04)
 * for the Audit Log listener to persist into audit_logs (HKDN_ERD 2.27).
 * Passwords and raw tokens must NEVER be included in beforeData/afterData.
 */
public record AuditEvent(
        Long actorUserId,
        String actionType,
        String targetEntity,
        String targetId,
        String ipAddress,
        Map<String, Object> beforeData,
        Map<String, Object> afterData
) {
}
