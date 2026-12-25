package com.gtel.pccc.common.audit.repository;

import com.gtel.pccc.common.audit.entity.AuditLog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;

public interface AuditLogRepository
        extends JpaRepository<AuditLog, Long> {

    @Query(
        value = """
            SELECT
                al.id AS "id",
                al.user_id AS "userId",
                u.username AS "actorUsername",
                u.full_name AS "actorFullName",
                al.action_type AS "actionType",
                al.target_entity AS "targetEntity",
                al.target_id AS "targetId",
                al.ip_address AS "ipAddress",
                al.created_at AS "createdAt"

            FROM audit_logs al

            LEFT JOIN users u
                ON u.id = al.user_id

            WHERE
                (
                    CAST(:actorName AS text) IS NULL

                    OR u.full_name ILIKE
                        '%' || CAST(:actorName AS text) || '%'

                    OR u.username ILIKE
                        '%' || CAST(:actorName AS text) || '%'
                )

                AND (
                    CAST(:content AS text) IS NULL

                    OR al.action_type ILIKE
                        '%' || CAST(:content AS text) || '%'

                    OR CAST(al.before_data AS text) ILIKE
                        '%' || CAST(:content AS text) || '%'

                    OR CAST(al.after_data AS text) ILIKE
                        '%' || CAST(:content AS text) || '%'
                )

                AND (
                    CAST(:targetEntity AS text) IS NULL

                    OR al.target_entity ILIKE
                        '%' || CAST(:targetEntity AS text) || '%'
                )

                AND (
                    CAST(:targetId AS text) IS NULL

                    OR al.target_id ILIKE
                        '%' || CAST(:targetId AS text) || '%'
                )

                AND (
                    CAST(:actionType AS text) IS NULL

                    OR al.action_type =
                        CAST(:actionType AS text)
                )

                AND (
                    CAST(:fromTimestamp AS timestamptz) IS NULL

                    OR al.created_at >=
                        CAST(:fromTimestamp AS timestamptz)
                )

                AND (
                    CAST(:toExclusive AS timestamptz) IS NULL

                    OR al.created_at <
                        CAST(:toExclusive AS timestamptz)
                )

            ORDER BY
                al.created_at DESC,
                al.id DESC
            """,

        countQuery = """
            SELECT COUNT(*)

            FROM audit_logs al

            LEFT JOIN users u
                ON u.id = al.user_id

            WHERE
                (
                    CAST(:actorName AS text) IS NULL

                    OR u.full_name ILIKE
                        '%' || CAST(:actorName AS text) || '%'

                    OR u.username ILIKE
                        '%' || CAST(:actorName AS text) || '%'
                )

                AND (
                    CAST(:content AS text) IS NULL

                    OR al.action_type ILIKE
                        '%' || CAST(:content AS text) || '%'

                    OR CAST(al.before_data AS text) ILIKE
                        '%' || CAST(:content AS text) || '%'

                    OR CAST(al.after_data AS text) ILIKE
                        '%' || CAST(:content AS text) || '%'
                )

                AND (
                    CAST(:targetEntity AS text) IS NULL

                    OR al.target_entity ILIKE
                        '%' || CAST(:targetEntity AS text) || '%'
                )

                AND (
                    CAST(:targetId AS text) IS NULL

                    OR al.target_id ILIKE
                        '%' || CAST(:targetId AS text) || '%'
                )

                AND (
                    CAST(:actionType AS text) IS NULL

                    OR al.action_type =
                        CAST(:actionType AS text)
                )

                AND (
                    CAST(:fromTimestamp AS timestamptz) IS NULL

                    OR al.created_at >=
                        CAST(:fromTimestamp AS timestamptz)
                )

                AND (
                    CAST(:toExclusive AS timestamptz) IS NULL

                    OR al.created_at <
                        CAST(:toExclusive AS timestamptz)
                )
            """,

        nativeQuery = true
    )
    Page<AuditLogListProjection> searchAuditLogs(

            @Param("actorName")
            String actorName,

            @Param("content")
            String content,

            @Param("targetEntity")
            String targetEntity,

            @Param("targetId")
            String targetId,

            @Param("actionType")
            String actionType,

            @Param("fromTimestamp")
            Instant fromTimestamp,

            @Param("toExclusive")
            Instant toExclusive,

            Pageable pageable
    );
}