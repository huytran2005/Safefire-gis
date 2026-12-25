package com.gtel.pccc.common.audit.repository;

import java.time.Instant;

public interface AuditLogListProjection {

    Long getId();
    Long getUserId();
    String getActorUsername();
    String getActorFullName();
    String getActionType();
    String getTargetEntity();
    String getTargetId();
    String getIpAddress();
    Instant getCreatedAt();
}