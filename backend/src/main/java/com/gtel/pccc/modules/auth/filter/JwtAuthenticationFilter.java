package com.gtel.pccc.modules.auth.filter;

import com.gtel.pccc.common.exception.BusinessException;
import com.gtel.pccc.common.exception.ErrorCode;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.UserAuthorityLoader;
import com.gtel.pccc.modules.auth.entity.User;
import com.gtel.pccc.modules.auth.handler.SecurityErrorResponseWriter;
import com.gtel.pccc.modules.auth.jwt.JwtClaims;
import com.gtel.pccc.modules.auth.jwt.JwtService;
import com.gtel.pccc.modules.auth.jwt.JwtTokenType;
import com.gtel.pccc.modules.auth.jwt.TokenRevocationStore;
import com.gtel.pccc.modules.auth.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;

/**
 * Validates Bearer JWT Access Tokens on every incoming HTTP request and populates
 * SecurityContext with CurrentUser (UC-001.6, UC-002.3, UC-002.6).
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtService jwtService;
    private final TokenRevocationStore tokenRevocationStore;
    private final UserRepository userRepository;
    private final UserAuthorityLoader userAuthorityLoader;
    private final SecurityErrorResponseWriter errorResponseWriter;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            TokenRevocationStore tokenRevocationStore,
            UserRepository userRepository,
            UserAuthorityLoader userAuthorityLoader,
            SecurityErrorResponseWriter errorResponseWriter
    ) {
        this.jwtService = jwtService;
        this.tokenRevocationStore = tokenRevocationStore;
        this.userRepository = userRepository;
        this.userAuthorityLoader = userAuthorityLoader;
        this.errorResponseWriter = errorResponseWriter;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith(BEARER_PREFIX)) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(BEARER_PREFIX.length()).trim();
        if (token.isEmpty()) {
            errorResponseWriter.write(request, response, ErrorCode.INVALID_TOKEN, ErrorCode.INVALID_TOKEN.getDefaultMessage(), null);
            return;
        }

        try {
            JwtClaims claims = jwtService.parseAndValidate(token, JwtTokenType.ACCESS);

            if (tokenRevocationStore.isRevoked(claims.jti())) {
                throw new BusinessException(ErrorCode.TOKEN_REVOKED);
            }

            User user = userRepository.findById(claims.userId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.INVALID_TOKEN));

            if (user.isLocked()) {
                Map<String, Object> details = user.getLockReason() != null
                        ? Map.of("lockReason", user.getLockReason())
                        : null;
                throw new BusinessException(ErrorCode.ACCOUNT_LOCKED, ErrorCode.ACCOUNT_LOCKED.getDefaultMessage(), details);
            }

            UserAuthorityLoader.UserAuthorities authorities = userAuthorityLoader.loadAuthorities(user.getId());
            CurrentUser currentUser = new CurrentUser(
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getFullName(),
                    authorities.roles(),
                    authorities.permissions(),
                    user.getOrganizationId(),
                    user.getAssignedAreaId()
            );

            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                    currentUser,
                    null,
                    currentUser.toGrantedAuthorities()
            );
            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authentication);

            filterChain.doFilter(request, response);
        } catch (BusinessException ex) {
            SecurityContextHolder.clearContext();
            errorResponseWriter.write(request, response, ex.getErrorCode(), ex.getMessage(), ex.getDetails());
        }
    }
}
