package com.gtel.pccc.common.security;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Component;

/**
 * Safe fallback used until the RBAC module registers its database-backed UserAuthorityLoader bean.
 */
@Component
@ConditionalOnMissingBean(UserAuthorityLoader.class)
public class DefaultUserAuthorityLoader implements UserAuthorityLoader {

    @Override
    public UserAuthorities loadAuthorities(Long userId) {
        return UserAuthorities.EMPTY;
    }
}
