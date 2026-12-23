// CategoryRepository.java
package com.svmart.catalog.repository;

import com.svmart.catalog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByPublicId(UUID publicId);
}
