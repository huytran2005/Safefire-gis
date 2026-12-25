package com.gtel.pccc.rbac.repository;

import com.gtel.pccc.rbac.entity.Permission;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PermissionRepository
        extends JpaRepository<Permission, Long> {

    Optional<Permission> findByCode(String code);

    List<Permission> findAllByOrderByModuleNameAscCodeAsc();

    List<Permission> findAllByModuleNameOrderByCodeAsc(String moduleName);

    boolean existsByCode(String code);
}