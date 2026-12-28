package com.svmart.catalog.repository;

import com.svmart.catalog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByPublicId(UUID publicId);
    boolean existsByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
    List<Category> findAllByActiveOrderByNameAsc(boolean active);
    List<Category> findAllByOrderByNameAsc();
}
