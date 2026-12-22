package com.gtel.pccc.common.security;

import java.util.Map;
import java.util.Set;

/**
 * Port for loading a user's roles and RBAC permissions (user_roles, roles, role_permissions, permissions).
 * Implemented by the RBAC module so Auth does not couple directly to RBAC entities.
 */
public interface UserAuthorityLoader {

    UserAuthorities loadAuthorities(Long userId);

    record UserAuthorities(
            Set<String> roles,
            Map<String, PermissionGrant> permissions
    ) {
        public static final UserAuthorities EMPTY = new UserAuthorities(Set.of(), Map.of());

        public UserAuthorities {
            roles = roles == null ? Set.of() : Set.copyOf(roles);
            permissions = permissions == null ? Map.of() : Map.copyOf(permissions);
        }
    }
}
