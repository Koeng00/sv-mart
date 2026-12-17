package com.svmart.auth.repository;

import com.svmart.auth.entity.Role;
import com.svmart.auth.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    @EntityGraph(attributePaths = {"roles", "roles.permissions"})
    Optional<User> findWithRolesByUsername(String username);

    @EntityGraph(attributePaths = {"roles", "roles.permissions"})
    Optional<User> findWithRolesByUserId(Long userId);

    boolean existsByUsername(String username);

    @Query("SELECT u.active As active, u.tokenVersion AS tokenVersion FROM User u WHERE u.userId = :userId")
    Optional<UserTokenCheck> findTokenCheckByUserId(Long userId);

    interface UserTokenCheck {
        boolean isActive();
        int getTokenVersion();
    }
}
