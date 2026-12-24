package com.gtel.pccc.auth.dto;

import com.gtel.pccc.auth.entity.User;

import java.util.List;
import java.util.Set;

public record AuthUserResponse(
        Long id,
        String username,
        String email,
        String fullName,
        Long organizationId,
        Long assignedAreaId,
        Set<String> roles
) {
    public AuthUserResponse {
        roles = Set.copyOf(roles);
    }

    public static AuthUserResponse from(User user, List<String> roles) {
        return new AuthUserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getFullName(),
                user.getOrganizationId(), user.getAssignedAreaId(), Set.copyOf(roles));
    }
}
