package com.gtel.pccc.common.security;

/**
 * Six action flags mapped 1-to-1 with columns in {@code role_permissions}.
 */
public enum PermissionAction {
    VIEW,
    CREATE,
    UPDATE,
    DELETE,
    APPROVE,
    EXPORT
}
