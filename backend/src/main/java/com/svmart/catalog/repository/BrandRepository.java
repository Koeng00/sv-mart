// BrandRepository.java
package com.svmart.catalog.repository;

import com.svmart.catalog.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    Optional<Brand> findByPublicId(UUID publicId);
    boolean existsByNameIgnoreCase(String name);
}
