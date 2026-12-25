package com.gtel.pccc.rbac.repository;

import com.gtel.pccc.rbac.entity.UserRole;
import com.gtel.pccc.rbac.entity.UserRoleId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserRoleRepository
        extends JpaRepository<UserRole, UserRoleId> {

    @Query("""
            SELECT ur
            FROM UserRole ur
            JOIN FETCH ur.role
            WHERE ur.id.userId = :userId
            ORDER BY ur.role.code
            """)
    List<UserRole> findAllWithRoleByUserId(
            @Param("userId") Long userId
    );
}