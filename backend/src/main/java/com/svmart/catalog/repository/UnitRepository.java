// UnitRepository.java
package com.svmart.catalog.repository;

import com.svmart.catalog.entity.Unit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UnitRepository extends JpaRepository<Unit, Long> {
    Optional<Unit> findByPublicId(UUID publicId);
    Optional<Unit> findByCodeIgnoreCase(String code);
}
