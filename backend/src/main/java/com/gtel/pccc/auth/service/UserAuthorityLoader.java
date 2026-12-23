package com.gtel.pccc.auth.service;

import com.gtel.pccc.auth.entity.User;
import com.gtel.pccc.auth.repository.UserPermissionProjection;
import com.gtel.pccc.auth.repository.UserRepository;
import com.gtel.pccc.common.security.CurrentUser;
import com.gtel.pccc.common.security.PermissionGrant;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Loads a user's effective roles and aggregated RBAC permission grants
 * into the shared {@link CurrentUser} contract.
 */
@Service
public class UserAuthorityLoader {

    private final UserRepository userRepository;

    public UserAuthorityLoader(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public Optional<CurrentUser> loadActiveUserById(Long userId) {
        return userRepository.findById(userId)
                .filter(User::isActive)
                .map(this::toCurrentUser);
    }

    @Transactional(readOnly = true)
    public CurrentUser toCurrentUser(User user) {
        Set<String> roles = new LinkedHashSet<>(userRepository.findRoleCodesByUserId(user.getId()));
        Map<String, PermissionGrant> permissions = aggregatePermissions(
                userRepository.findPermissionRowsByUserId(user.getId())
        );

        return new CurrentUser(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                roles,
                permissions,
                user.getOrganizationId(),
                user.getAssignedAreaId()
        );
    }

    private Map<String, PermissionGrant> aggregatePermissions(List<UserPermissionProjection> rows) {
        Map<String, PermissionGrant> result = new LinkedHashMap<>();
        for (UserPermissionProjection row : rows) {
            PermissionGrant grant = new PermissionGrant(
                    row.getCanView(),
                    row.getCanCreate(),
                    row.getCanUpdate(),
                    row.getCanDelete(),
                    row.getCanApprove(),
                    row.getCanExport()
            );
            result.merge(row.getPermissionCode(), grant, PermissionGrant::merge);
        }
        return result;
    }
}
