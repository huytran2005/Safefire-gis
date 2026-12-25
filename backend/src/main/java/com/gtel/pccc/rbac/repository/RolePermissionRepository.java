package com.gtel.pccc.rbac.repository;

import com.gtel.pccc.rbac.entity.RolePermission;
import com.gtel.pccc.rbac.entity.RolePermissionId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RolePermissionRepository
        extends JpaRepository<RolePermission, RolePermissionId> {

    @Query("""
            SELECT rp
            FROM RolePermission rp
            JOIN FETCH rp.permission
            WHERE rp.id.roleId = :roleId
            ORDER BY rp.permission.code
            """)
    List<RolePermission> findAllWithPermissionByRoleId(
            @Param("roleId") Long roleId
    );

    @Query("""
            SELECT rp
            FROM RolePermission rp
            JOIN FETCH rp.role
            WHERE rp.id.permissionId = :permissionId
            ORDER BY rp.role.code
            """)
    List<RolePermission> findAllWithRoleByPermissionId(
            @Param("permissionId") Long permissionId
    );
}