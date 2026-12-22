package com.gtel.pccc.modules.auth.dto;

import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionGrant;
import com.gtel.pccc.modules.auth.entity.User;

import java.util.Map;
import java.util.Set;

/**
 * User identity, area scoping, roles, and permissions returned to Web/Mobile for role-based navigation (UC-001.7).
 */
public record UserProfileResponse(
        Long id,
        String username,
        String email,
        String fullName,
        Long organizationId,
        Long assignedAreaId,
        Set<String> roles,
        Map<String, PermissionGrant> permissions
) {
    public static UserProfileResponse from(User user, Set<String> roles, Map<String, PermissionGrant> permissions) {
        return new UserProfileResponse(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getOrganizationId(),
                user.getAssignedAreaId(),
                roles,
                permissions
        );
    }

    public static UserProfileResponse from(CurrentUser currentUser) {
        return new UserProfileResponse(
                currentUser.userId(),
                currentUser.username(),
                currentUser.email(),
                currentUser.fullName(),
                currentUser.organizationId(),
                currentUser.assignedAreaId(),
                currentUser.roles(),
                currentUser.permissions()
        );
    }
}
