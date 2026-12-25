package com.gtel.pccc.rbac.service;

import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionAction;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component("rbacAuthorizationService")
public class RbacAuthorizationService {

    
    public boolean hasPermission(
            Authentication authentication,
            String permissionCode,
            String actionName
    ) {
        CurrentUser currentUser = getCurrentUser(authentication);

        if (currentUser == null
                || !StringUtils.hasText(permissionCode)
                || !StringUtils.hasText(actionName)) {
            return false;
        }

        PermissionAction action;

        try {
            action = PermissionAction.valueOf(
                    actionName.trim().toUpperCase()
            );
        } catch (IllegalArgumentException ex) {
            return false;
        }

        return currentUser.hasPermission(
                permissionCode.trim(),
                action
        );
    }

   
    public boolean hasRole(
            Authentication authentication,
            String roleCode
    ) {
        CurrentUser currentUser = getCurrentUser(authentication);

        if (currentUser == null || !StringUtils.hasText(roleCode)) {
            return false;
        }

        String normalizedRole = roleCode.trim().toUpperCase();

        if (normalizedRole.startsWith("ROLE_")) {
            normalizedRole = normalizedRole.substring(5);
        }

        return currentUser.hasRole(normalizedRole);
    }

    
    public boolean hasAnyRole(
            Authentication authentication,
            String... roleCodes
    ) {
        if (roleCodes == null || roleCodes.length == 0) {
            return false;
        }

        for (String roleCode : roleCodes) {
            if (hasRole(authentication, roleCode)) {
                return true;
            }
        }

        return false;
    }

    
    private CurrentUser getCurrentUser(
            Authentication authentication
    ) {
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            return null;
        }

        Object principal = authentication.getPrincipal();

        if (!(principal instanceof CurrentUser currentUser)) {
            return null;
        }

        return currentUser;
    }
}