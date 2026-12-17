package com.svmart.auth.repository;

import com.svmart.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    @Modifying
    @Query("""
        UPDATE RefreshToken rt
        SET rt.revokedAt = :now, rt.revokedReason = :reason
        WHERE rt.tokenFamilyId = :familyId AND rt.revokedAt IS NULL
    """)
    int revokeFamily(UUID familyId, Instant now, String reason);

    @Modifying
    @Query("""
        UPDATE RefreshToken rt
        SET rt.revokedAt = :now, rt.revokedBy = :revokedBy, rt.revokedReason = :reason
        WHERE rt.user.userId = :userId AND rt.revokedAt IS NULL
    """)
    int revokeAllActiveByUser(Long userId, Instant now, Long revokedBy, String reason);
}
