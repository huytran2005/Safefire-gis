package com.gtel.pccc.common.audit.listener;

import com.gtel.pccc.common.audit.AuditEvent;
import com.gtel.pccc.common.audit.service.AuditLogService;

import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class AuditEventListener {

    private final AuditLogService auditLogService;

    public AuditEventListener(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @EventListener
    public void handleAuditEvent(AuditEvent event) {

        auditLogService.record(event);
    }
}