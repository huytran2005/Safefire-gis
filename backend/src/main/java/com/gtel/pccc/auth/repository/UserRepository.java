package com.gtel.pccc.auth.repository;

import com.gtel.pccc.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsernameIgnoreCaseOrEmailIgnoreCase(String username, String email);

    @Query(value = """
            SELECT r.code
            FROM user_roles ur
            JOIN roles r ON r.id = ur.role_id
            WHERE ur.user_id = :userId
            ORDER BY r.code
            """, nativeQuery = true)
    List<String> findRoleCodesByUserId(@Param("userId") Long userId);

    @Query(value = """
            SELECT
                p.code AS permissionCode,
                rp.can_view AS canView,
                rp.can_create AS canCreate,
                rp.can_update AS canUpdate,
                rp.can_delete AS canDelete,
                rp.can_approve AS canApprove,
                rp.can_export AS canExport
            FROM user_roles ur
            JOIN role_permissions rp ON rp.role_id = ur.role_id
            JOIN permissions p ON p.id = rp.permission_id
            WHERE ur.user_id = :userId
            """, nativeQuery = true)
    List<UserPermissionProjection> findPermissionRowsByUserId(@Param("userId") Long userId);
}
