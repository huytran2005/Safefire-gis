package com.gtel.pccc.common.audit.service;

import com.gtel.pccc.auth.entity.User;
import com.gtel.pccc.auth.repository.UserRepository;

import com.gtel.pccc.common.audit.dto.AuditLogDetailResponse;
import com.gtel.pccc.common.audit.dto.AuditLogListResponse;

import com.gtel.pccc.common.audit.entity.AuditLog;

import com.gtel.pccc.common.audit.repository.AuditLogListProjection;
import com.gtel.pccc.common.audit.repository.AuditLogRepository;

import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;

import com.gtel.pccc.common.response.PageResponse;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import tools.jackson.databind.JsonNode;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

@Service
@Transactional(readOnly = true)
public class AuditLogQueryService {

    private static final ZoneId BUSINESS_TIME_ZONE =
            ZoneId.of("Asia/Ho_Chi_Minh");

    private static final int MAX_PAGE_SIZE = 100;

    private final AuditLogRepository auditLogRepository;

    private final UserRepository userRepository;

    private final AuditDataSanitizer sanitizer;

    public AuditLogQueryService(
            AuditLogRepository auditLogRepository,
            UserRepository userRepository,
            AuditDataSanitizer sanitizer
    ) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
        this.sanitizer = sanitizer;
    }

    public PageResponse<AuditLogListResponse> searchAuditLogs(

            String actorName,
            String content,
            String targetEntity,
            String targetId,
            String actionType,
            LocalDate fromDate,
            LocalDate toDate,
            int page,
            int size

    ) {

        validatePagination(page, size);

        validateDateRange(fromDate, toDate);

        Instant fromTimestamp = fromDate == null
                ? null
                : fromDate.atStartOfDay(BUSINESS_TIME_ZONE)
                    .toInstant();

        Instant toExclusive = toDate == null
                ? null
                : toDate.plusDays(1)
                    .atStartOfDay(BUSINESS_TIME_ZONE)
                    .toInstant();

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.unsorted()
        );

        Page<AuditLogListProjection> result =
                auditLogRepository.searchAuditLogs(
                        normalize(actorName),
                        normalize(content),
                        normalize(targetEntity),
                        normalize(targetId),
                        normalizeActionType(actionType),
                        fromTimestamp,
                        toExclusive,
                        pageable
                );

        Page<AuditLogListResponse> responsePage =
                result.map(AuditLogListResponse::from);

        return PageResponse.from(responsePage);
    }

    public AuditLogDetailResponse getAuditLogDetail(Long id) {

        if (id == null || id <= 0) {
            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    "Audit log ID must be greater than zero"
            );
        }

        AuditLog auditLog = auditLogRepository.findById(id)
                .orElseThrow(() ->
                        new BusinessException(
                                ErrorCode.NOT_FOUND,
                                "Audit log not found"
                        )
                );

        User actor = null;

        if (auditLog.getUserId() != null) {

            actor = userRepository.findById(auditLog.getUserId())
                    .orElse(null);
        }

        JsonNode beforeData = sanitizer.sanitize(
                auditLog.getBeforeData()
        );

        JsonNode afterData = sanitizer.sanitize(
                auditLog.getAfterData()
        );

        return new AuditLogDetailResponse(
                auditLog.getId(),
                auditLog.getUserId(),
                actor != null ? actor.getUsername() : null,
                actor != null ? actor.getFullName() : null,
                auditLog.getActionType(),
                auditLog.getTargetEntity(),
                auditLog.getTargetId(),
                auditLog.getIpAddress(),
                beforeData,
                afterData,
                auditLog.getCreatedAt()
        );
    }

    private void validatePagination(int page, int size) {
        if (page < 0) {
            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    "Page must be greater than or equal to zero"
            );
        }

        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    "Page size must be between 1 and 100"
            );
        }
    }

    private void validateDateRange(
            LocalDate fromDate,
            LocalDate toDate
    ) {

        if (fromDate != null
                && toDate != null
                && fromDate.isAfter(toDate)) {

            throw new BusinessException(
                    ErrorCode.VALIDATION_ERROR,
                    "fromDate must not be after toDate"
            );
        }
    }

    private String normalize(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }

        return value.trim();
    }

    private String normalizeActionType(String value) {
        if (!StringUtils.hasText(value)) {
            return null;
        }

        return value.trim().toUpperCase(java.util.Locale.ROOT);
    }
}