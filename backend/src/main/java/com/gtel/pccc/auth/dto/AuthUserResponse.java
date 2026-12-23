package com.gtel.pccc.auth.dto;

import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionGrant;

import java.util.Map;
import java.util.Set;

/**
 * User profile and effective RBAC matrix returned on login and {@code /auth/me}
 * so Web and Mobile clients can route screens by role and permissions.
 */
public record AuthUserResponse(
        Long id,
        String username,
        String email,
        String fullName,
        Long organizationId,
        Long assignedAreaId,
        Set<String> roles,
        Map<String, PermissionGrant> permissions
) {
    public static AuthUserResponse from(CurrentUser user) {
        return new AuthUserResponse(
                user.userId(),
                user.username(),
                user.email(),
                user.fullName(),
                user.organizationId(),
                user.assignedAreaId(),
                user.roles(),
                user.permissions()
        );
    }
}
