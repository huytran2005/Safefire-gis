package com.gtel.pccc.modules.auth.filter;

import com.gtel.pccc.common.enums.UserAccountStatus;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.UserAuthorityLoader;
import com.gtel.pccc.modules.auth.config.JwtProperties;
import com.gtel.pccc.modules.auth.entity.User;
import com.gtel.pccc.modules.auth.handler.SecurityErrorResponseWriter;
import com.gtel.pccc.modules.auth.jwt.InMemoryTokenRevocationStore;
import com.gtel.pccc.modules.auth.jwt.JwtClaims;
import com.gtel.pccc.modules.auth.jwt.JwtService;
import com.gtel.pccc.modules.auth.jwt.JwtTokenType;
import com.gtel.pccc.modules.auth.repository.UserRepository;
import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtAuthenticationFilterTest {

    private static final String TEST_SECRET =
            "c2FmZWZpcmUtZ2lzLXRlc3Qtand0LXNlY3JldC1rZXktMjU2LWJpdHMtbWluaW11bQ==";

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserAuthorityLoader userAuthorityLoader;

    @Mock
    private FilterChain filterChain;

    private JwtService jwtService;
    private InMemoryTokenRevocationStore revocationStore;
    private JwtAuthenticationFilter filter;
    private User activeUser;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(new JwtProperties(TEST_SECRET, "safefire-gis", 900_000L, 604_800_000L));
        revocationStore = new InMemoryTokenRevocationStore();
        SecurityErrorResponseWriter writer = new SecurityErrorResponseWriter(new ObjectMapper());
        filter = new JwtAuthenticationFilter(jwtService, revocationStore, userRepository, userAuthorityLoader, writer);

        activeUser = new User(
                5L, "admin01", "admin@pccc.gov.vn", "$2a$10$hash", "Admin User",
                null, "AD-01", "Admin", 1L, 2L,
                UserAccountStatus.ACTIVE, null, null
        );
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void validAccessToken_populatesCurrentUserInSecurityContext() throws Exception {
        String token = jwtService.generateAccessToken(activeUser, Set.of("ADMIN"));
        when(userRepository.findById(5L)).thenReturn(Optional.of(activeUser));
        when(userAuthorityLoader.loadAuthorities(5L))
                .thenReturn(new UserAuthorityLoader.UserAuthorities(Set.of("ADMIN"), Map.of()));

        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/auth/me");
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, filterChain);

        verify(filterChain).doFilter(request, response);
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        assertThat(auth).isNotNull();
        assertThat(auth.getPrincipal()).isInstanceOf(CurrentUser.class);
        CurrentUser principal = (CurrentUser) auth.getPrincipal();
        assertThat(principal.userId()).isEqualTo(5L);
        assertThat(principal.hasRole("ADMIN")).isTrue();
        assertThat(principal.assignedAreaId()).isEqualTo(2L);
    }

    @Test
    void revokedAccessToken_returns401AndBlocksRequest() throws Exception {
        String token = jwtService.generateAccessToken(activeUser, Set.of("ADMIN"));
        JwtClaims claims = jwtService.parseAndValidate(token, JwtTokenType.ACCESS);
        revocationStore.revoke(claims.jti(), claims.expiresAt());

        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/auth/me");
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, filterChain);

        verify(filterChain, never()).doFilter(request, response);
        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getContentAsString()).contains("TOKEN_REVOKED");
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
    }

    @Test
    void lockedUserMidSession_returns403WithLockReason() throws Exception {
        User locked = new User(
                5L, "admin01", "admin@pccc.gov.vn", "$2a$10$hash", "Admin User",
                null, "AD-01", "Admin", 1L, 2L,
                UserAccountStatus.LOCKED, "Tam khoa tai khoan", null
        );
        String token = jwtService.generateAccessToken(locked, Set.of("ADMIN"));
        when(userRepository.findById(5L)).thenReturn(Optional.of(locked));

        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/v1/auth/me");
        request.addHeader(HttpHeaders.AUTHORIZATION, "Bearer " + token);
        MockHttpServletResponse response = new MockHttpServletResponse();

        filter.doFilter(request, response, filterChain);

        verify(filterChain, never()).doFilter(request, response);
        assertThat(response.getStatus()).isEqualTo(403);
        assertThat(response.getContentAsString()).contains("ACCOUNT_LOCKED");
        assertThat(response.getContentAsString()).contains("Tam khoa tai khoan");
    }
}
