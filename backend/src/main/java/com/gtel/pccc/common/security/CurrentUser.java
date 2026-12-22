package com.gtel.pccc.common.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.Collection;
import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Shared Contract #1: Authenticated user principal stored in SecurityContext.
 * Used by Auth (JWT Filter), RBAC Middleware (UC-003.7), Audit Log (UC-004),
 * and downstream business modules (e.g., area scoping for INSPECTOR per U8.2).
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
        roles = roles == null ? Set.of() : Collections.unmodifiableSet(Set.copyOf(roles));
        permissions = permissions == null ? Map.of() : Collections.unmodifiableMap(Map.copyOf(permissions));
    }

    public boolean hasRole(String roleCode) {
        return roleCode != null && roles.contains(roleCode);
    }

    public boolean hasPermission(String permissionCode, PermissionAction action) {
        if (permissionCode == null || action == null) {
            return false;
        }
        PermissionGrant grant = permissions.get(permissionCode);
        return grant != null && grant.allows(action);
    }

    public boolean isInAssignedArea(Long areaId) {
        return assignedAreaId != null && Objects.equals(assignedAreaId, areaId);
    }

    public Collection<GrantedAuthority> toGrantedAuthorities() {
        return roles.stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role))
                .collect(Collectors.toUnmodifiableSet());
    }
}
