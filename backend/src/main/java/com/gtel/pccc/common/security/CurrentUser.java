package com.gtel.pccc.common.security;

import java.util.Arrays;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Authenticated principal stored inside {@code SecurityContextHolder}.
 * Shared contract between Auth (JWT Filter) and RBAC / Area-Scope / Audit modules.
 */
public record CurrentUser(
        Long userId,
        String username,
        String email,
        String fullName,
        Set<String> roles,
        Map<String, PermissionGrant> permissions,
        Long organizationId,
        Long assignedAreaId
) {
    public CurrentUser {
        Objects.requireNonNull(userId, "userId must not be null");
        Objects.requireNonNull(username, "username must not be null");
        roles = roles == null ? Set.of() : Set.copyOf(roles);
        permissions = permissions == null ? Map.of() : Map.copyOf(permissions);
    }

    public boolean hasRole(String roleCode) {
        return roleCode != null && roles.contains(roleCode);
    }

    public boolean hasAnyRole(String... roleCodes) {
        if (roleCodes == null || roleCodes.length == 0) {
            return false;
        }
        return Arrays.stream(roleCodes).anyMatch(this::hasRole);
    }

    public boolean hasPermission(String permissionCode, PermissionAction action) {
        if (permissionCode == null || action == null) {
            return false;
        }
        return permissions.getOrDefault(permissionCode, PermissionGrant.NONE).allows(action);
    }
}
