package com.gtel.pccc.rbac.service;

import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionGrant;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.Authentication;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class RbacAuthorizationServiceTest {

    private RbacAuthorizationService service;

    private CurrentUser inspector;

    private Authentication authentication;

    @BeforeEach
    void setUp() {

        service = new RbacAuthorizationService();

        PermissionGrant facilityGrant = new PermissionGrant(
                true,
                true,
                true, 
                false,
                false,
                false
        );

        inspector = new CurrentUser(
                3L,
                "inspector_demo",
                "inspector@safefire.dev",
                "Inspector Demo",
                Set.of("INSPECTOR"),
                Map.of(
                        "facility_management",
                        facilityGrant
                ),
                1L,
                2L
        );

        authentication =
                new UsernamePasswordAuthenticationToken(
                        inspector,
                        null,
                        List.of()
                );
    }

    @Test
    void hasPermission_viewAllowed_returnsTrue() {

        boolean result = service.hasPermission(
                authentication,
                "facility_management",
                "VIEW"
        );

        assertThat(result).isTrue();
    }

    @Test
    void hasPermission_deleteDenied_returnsFalse() {

        boolean result = service.hasPermission(
                authentication,
                "facility_management",
                "DELETE"
        );

        assertThat(result).isFalse();
    }

    @Test
    void hasPermission_unknownPermission_returnsFalse() {

        boolean result = service.hasPermission(
                authentication,
                "unknown_permission",
                "VIEW"
        );

        assertThat(result).isFalse();
    }

    @Test
    void hasPermission_invalidAction_returnsFalse() {

        boolean result = service.hasPermission(
                authentication,
                "facility_management",
                "INVALID"
        );

        assertThat(result).isFalse();
    }

    @Test
    void hasRole_inspector_returnsTrue() {

        boolean result = service.hasRole(
                authentication,
                "INSPECTOR"
        );

        assertThat(result).isTrue();
    }

    @Test
    void hasRole_admin_returnsFalse() {

        boolean result = service.hasRole(
                authentication,
                "ADMIN"
        );

        assertThat(result).isFalse();
    }

    @Test
    void hasAnyRole_inspector_returnsTrue() {

        boolean result = service.hasAnyRole(
                authentication,
                "ADMIN",
                "LEADER",
                "INSPECTOR"
        );

        assertThat(result).isTrue();
    }

    @Test
    void unauthenticatedPrincipal_returnsFalse() {

        Authentication invalidAuthentication =
                new UsernamePasswordAuthenticationToken(
                        "unknown_user",
                        null,
                        List.of()
                );

        boolean result = service.hasPermission(
                invalidAuthentication,
                "facility_management",
                "VIEW"
        );

        assertThat(result).isFalse();
    }
}