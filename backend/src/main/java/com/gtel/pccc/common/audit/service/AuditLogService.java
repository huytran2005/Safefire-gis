package com.gtel.pccc.common.audit.service;

import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.audit.entity.AuditLog;
import com.gtel.pccc.common.audit.repository.AuditLogRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import tools.jackson.databind.JsonNode;

import java.util.Objects;

@Service
public class AuditLogService {

    private static final int MAX_IP_LENGTH = 45;

    private final AuditLogRepository auditLogRepository;
    private final AuditDataSanitizer sanitizer;

    public AuditLogService(
            AuditLogRepository auditLogRepository,
            AuditDataSanitizer sanitizer
    ) {
        this.auditLogRepository = auditLogRepository;
        this.sanitizer = sanitizer;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public AuditLog record(AuditEvent event) {

        Objects.requireNonNull(event, "AuditEvent must not be null");

        JsonNode beforeData = sanitizer.sanitize(
                event.beforeData()
        );

        JsonNode afterData = sanitizer.sanitize(
                event.afterData()
        );

        String ipAddress = normalizeIpAddress(
                event.ipAddress()
        );

        AuditLog auditLog = new AuditLog(
                event.actorUserId(),
                event.actionType(),
                event.targetEntity(),
                event.targetId(),
                ipAddress,
                beforeData,
                afterData,
                event.occurredAt()
        );

        return auditLogRepository.save(auditLog);
    }

    private String normalizeIpAddress(String ipAddress) {

        if (ipAddress == null || ipAddress.isBlank()) {
            return null;
        }

        String trimmed = ipAddress.trim();

        if (trimmed.length() > MAX_IP_LENGTH) {
            return trimmed.substring(0, MAX_IP_LENGTH);
        }

        return trimmed;
    }
}