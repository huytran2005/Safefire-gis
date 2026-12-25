package com.gtel.pccc.common.security;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AreaScopeServiceTest {

    private AreaScopeService areaScopeService;

    @BeforeEach
    void setUp() {
        areaScopeService = new AreaScopeService();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    private void authenticate(
            String role,
            Long organizationId,
            Long assignedAreaId
    ) {

        CurrentUser currentUser = new CurrentUser(
                1L,
                "demo_user",
                "demo@safefire.dev",
                "Demo User",
                Set.of(role),
                Map.of(),
                organizationId,
                assignedAreaId
        );

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        currentUser,
                        null,
                        List.of()
                );

        var context = SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);

        SecurityContextHolder.setContext(context);
    }

    @Test
    void inspectorCanAccessSameAreaAndOrganization() {

        authenticate("INSPECTOR", 5L, 10L);

        boolean result = areaScopeService.canAccessResource(
                10L,
                5L
        );

        assertThat(result).isTrue();
    }

    @Test
    void inspectorCannotAccessDifferentArea() {

        authenticate("INSPECTOR", 5L, 10L);

        boolean result = areaScopeService.canAccessResource(
                20L,
                5L
        );

        assertThat(result).isFalse();
    }

    @Test
    void inspectorCannotAccessDifferentOrganization() {

        authenticate("INSPECTOR", 5L, 10L);

        boolean result = areaScopeService.canAccessResource(
                10L,
                8L
        );

        assertThat(result).isFalse();
    }

    @Test
    void inspectorCanAccessResourceWithoutOrganization() {

        authenticate("INSPECTOR", 5L, 10L);

        boolean result = areaScopeService.canAccessResource(
                10L,
                null
        );

        assertThat(result).isTrue();
    }

    @Test
    void inspectorWithoutAssignedAreaCannotAccessResource() {

        authenticate("INSPECTOR", 5L, null);

        boolean result = areaScopeService.canAccessResource(
                10L,
                5L
        );

        assertThat(result).isFalse();
    }

    @Test
    void inspectorWithoutOrganizationCannotAccessAssignedOrganization() {

        authenticate("INSPECTOR", null, 10L);

        boolean result = areaScopeService.canAccessResource(
                10L,
                5L
        );

        assertThat(result).isFalse();
    }

    @Test
    void inspectorCanAccessOnlyAssignedOrganization() {

        authenticate("INSPECTOR", 5L, 10L);

        assertThat(
                areaScopeService.canAccessOrganization(5L)
        ).isTrue();

        assertThat(
                areaScopeService.canAccessOrganization(8L)
        ).isFalse();
    }

    @Test
    void inspectorCanAccessOnlyAssignedArea() {

        authenticate("INSPECTOR", 5L, 10L);

        assertThat(
                areaScopeService.canAccessArea(10L)
        ).isTrue();

        assertThat(
                areaScopeService.canAccessArea(20L)
        ).isFalse();
    }

    @Test
    void adminCanAccessOutsideAssignedArea() {

        authenticate("ADMIN", 5L, 10L);

        boolean result = areaScopeService.canAccessResource(
                20L,
                8L
        );

        assertThat(result).isTrue();
    }

    @Test
    void leaderCanAccessOutsideAssignedArea() {

        authenticate("LEADER", 5L, 10L);

        boolean result = areaScopeService.canAccessResource(
                20L,
                8L
        );

        assertThat(result).isTrue();
    }

    @Test
    void getCurrentScopeReturnsCorrectInformation() {

        authenticate("INSPECTOR", 5L, 10L);

        AreaScopeService.Scope scope =
                areaScopeService.getCurrentScope();

        assertThat(scope.restrictedToInspector()).isTrue();
        assertThat(scope.assignedAreaId()).isEqualTo(10L);
        assertThat(scope.organizationId()).isEqualTo(5L);
    }

    @Test
    void unauthenticatedUserCannotAccessResource() {

        SecurityContextHolder.clearContext();

        boolean result = areaScopeService.canAccessResource(
                10L,
                5L
        );

        assertThat(result).isFalse();
    }

    @Test
    void requireAccessThrowsExceptionWhenOutOfScope() {

        authenticate("INSPECTOR", 5L, 10L);

        assertThatThrownBy(() ->
                areaScopeService.requireAccessToResource(
                        20L,
                        8L
                )
        ).isInstanceOf(AccessDeniedException.class);
    }
}