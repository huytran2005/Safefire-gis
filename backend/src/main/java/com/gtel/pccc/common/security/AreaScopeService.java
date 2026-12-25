package com.gtel.pccc.common.security;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Objects;

@Component("areaScopeService")
public class AreaScopeService {

    public Scope getCurrentScope() {

        CurrentUser currentUser = getCurrentUser();

        if (currentUser == null) {
            throw new AccessDeniedException(
                    "Authenticated user information is unavailable"
            );
        }

        return new Scope(
                isInspector(currentUser),
                currentUser.assignedAreaId(),
                currentUser.organizationId()
        );
    }

    public Long getAssignedAreaId() {
        return getCurrentScope().assignedAreaId();
    }

    public Long getOrganizationId() {
        return getCurrentScope().organizationId();
    }


    public boolean isAreaRestricted() {
        return getCurrentScope().restrictedToInspector();
    }

    public boolean canAccessArea(Long resourceAreaId) {

        CurrentUser currentUser = getCurrentUser();

        if (currentUser == null) {
            return false;
        }

        if (!isInspector(currentUser)) {
            return true;
        }

        Long assignedAreaId = currentUser.assignedAreaId();

        return assignedAreaId != null
                && resourceAreaId != null
                && Objects.equals(assignedAreaId, resourceAreaId);
    }

    public boolean canAccessOrganization(Long resourceOrganizationId) {

        CurrentUser currentUser = getCurrentUser();

        if (currentUser == null) {
            return false;
        }

        if (!isInspector(currentUser)) {
            return true;
        }

        Long assignedOrganizationId = currentUser.organizationId();

        return assignedOrganizationId != null
                && resourceOrganizationId != null
                && Objects.equals(
                        assignedOrganizationId,
                        resourceOrganizationId
                );
    }

    public boolean canAccessResource(
            Long resourceAreaId,
            Long resourceOrganizationId
    ) {

        CurrentUser currentUser = getCurrentUser();

        if (currentUser == null) {
            return false;
        }

        if (!isInspector(currentUser)) {
            return true;
        }

        if (currentUser.assignedAreaId() == null
                || resourceAreaId == null
                || !Objects.equals(
                        currentUser.assignedAreaId(),
                        resourceAreaId
                )) {
            return false;
        }

        if (resourceOrganizationId != null) {
            return currentUser.organizationId() != null
                    && Objects.equals(
                            currentUser.organizationId(),
                            resourceOrganizationId
                    );
        }

        return true;
    }

    
    public void requireAccessToResource(
            Long resourceAreaId,
            Long resourceOrganizationId
    ) {

        if (!canAccessResource(
                resourceAreaId,
                resourceOrganizationId
        )) {
            throw new AccessDeniedException(
                    "You do not have access to this area or organization"
            );
        }
    }

    
    private CurrentUser getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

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

   
    private boolean isInspector(CurrentUser currentUser) {

        return currentUser.roles()
                .stream()
                .anyMatch(role -> "INSPECTOR".equalsIgnoreCase(role));
    }

    
    public record Scope(
            boolean restrictedToInspector,
            Long assignedAreaId,
            Long organizationId
    ) {
    }
}