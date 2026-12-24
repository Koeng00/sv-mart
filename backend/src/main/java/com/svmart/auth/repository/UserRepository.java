package com.svmart.auth.repository;

import com.svmart.auth.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);
    Optional<User> findByPublicId(UUID publicId);
    Optional<User> findFirstByOrderByIdAsc();
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByEmailAndIdNot(String email, Long id);

    @Query("""
        SELECT DISTINCT u FROM User u
        LEFT JOIN u.roles r
        WHERE (:role IS NULL OR r.code = :role)
          AND (:active IS NULL OR u.active = :active)
          AND (:search IS NULL OR LOWER(u.username) LIKE :search
               OR LOWER(u.fullName) LIKE :search
               OR (u.email IS NOT NULL AND LOWER(u.email) LIKE :search))
        """)
    Page<User> searchUsers(
            @Param("role") String role,
            @Param("active") Boolean active,
            @Param("search") String search,
            Pageable pageable
    );
}
