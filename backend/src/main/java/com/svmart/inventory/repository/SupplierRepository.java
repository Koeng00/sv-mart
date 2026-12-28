package com.svmart.inventory.repository;

import com.svmart.inventory.entity.Supplier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    Optional<Supplier> findByPublicId(UUID publicId);

    @Query("""
        SELECT s FROM Supplier s
        WHERE (:active IS NULL OR s.active = :active)
          AND (:search IS NULL OR LOWER(s.name) LIKE :search
               OR (s.contactPhone IS NOT NULL AND LOWER(s.contactPhone) LIKE :search)
               OR (s.email IS NOT NULL AND LOWER(s.email) LIKE :search))
        """)
    Page<Supplier> searchSuppliers(
            @Param("active") Boolean active,
            @Param("search") String search,
            Pageable pageable
    );
}
