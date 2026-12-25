package com.gtel.pccc.common.audit.controller;

import com.gtel.pccc.common.audit.dto.AuditLogDetailResponse;
import com.gtel.pccc.common.audit.dto.AuditLogListResponse;

import com.gtel.pccc.common.audit.service.AuditLogQueryService;

import com.gtel.pccc.common.response.ApiResponse;
import com.gtel.pccc.common.response.PageResponse;

import org.springframework.format.annotation.DateTimeFormat;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/audit-logs")

@PreAuthorize("hasRole('ADMIN')")
public class AuditLogController {

    private final AuditLogQueryService auditLogQueryService;

    public AuditLogController(
            AuditLogQueryService auditLogQueryService
    ) {
        this.auditLogQueryService = auditLogQueryService;
    }

    @GetMapping
    public ApiResponse<PageResponse<AuditLogListResponse>> searchAuditLogs(

            @RequestParam(required = false)
            String actorName,

            @RequestParam(required = false)
            String content,

            @RequestParam(required = false)
            String targetEntity,

            @RequestParam(required = false)
            String targetId,

            @RequestParam(required = false)
            String actionType,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate fromDate,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate toDate,

            @RequestParam(defaultValue = "0")
            int page,

            @RequestParam(defaultValue = "20")
            int size

    ) {

        PageResponse<AuditLogListResponse> result =
                auditLogQueryService.searchAuditLogs(

                        actorName,

                        content,

                        targetEntity,

                        targetId,

                        actionType,

                        fromDate,

                        toDate,

                        page,

                        size
                );

        return ApiResponse.ok(
                "Audit logs retrieved successfully",
                result
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<AuditLogDetailResponse> getAuditLogDetail(

            @PathVariable Long id

    ) {

        AuditLogDetailResponse result =
                auditLogQueryService.getAuditLogDetail(id);

        return ApiResponse.ok(
                "Audit log detail retrieved successfully",
                result
        );
    }
}