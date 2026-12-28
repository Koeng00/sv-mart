package com.svmart.catalog.repository;

import com.svmart.catalog.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByPublicId(UUID publicId);

    Optional<Product> findByPublicIdAndActiveTrue(UUID publicId);

    Optional<Product> findBySkuIgnoreCase(String sku);

    boolean existsBySkuIgnoreCase(String sku);

    boolean existsBySkuIgnoreCaseAndIdNot(String sku, Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.publicId = :publicId")
    Optional<Product> findByPublicIdForUpdate(@Param("publicId") UUID publicId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id IN :ids ORDER BY p.id ASC")
    List<Product> findAllByIdInForUpdate(@Param("ids") Collection<Long> ids);

    @Query(
        value = """
            SELECT p FROM Product p
            JOIN FETCH p.category c
            WHERE (:active IS NULL OR p.active = :active)
              AND (:categoryPublicId IS NULL OR c.publicId = :categoryPublicId)
              AND (:lowStockOnly = false OR p.stockQty <= p.lowStockThreshold)
              AND (:search IS NULL OR LOWER(p.name) LIKE :search OR LOWER(p.sku) LIKE :search)
            """,
        countQuery = """
            SELECT COUNT(p) FROM Product p
            JOIN p.category c
            WHERE (:active IS NULL OR p.active = :active)
              AND (:categoryPublicId IS NULL OR c.publicId = :categoryPublicId)
              AND (:lowStockOnly = false OR p.stockQty <= p.lowStockThreshold)
              AND (:search IS NULL OR LOWER(p.name) LIKE :search OR LOWER(p.sku) LIKE :search)
            """
    )
    Page<Product> searchProducts(
            @Param("active") Boolean active,
            @Param("categoryPublicId") UUID categoryPublicId,
            @Param("lowStockOnly") boolean lowStockOnly,
            @Param("search") String search,
            Pageable pageable
    );

    @Query("""
        SELECT p FROM Product p
        JOIN FETCH p.category c
        WHERE p.active = true AND p.stockQty <= p.lowStockThreshold
        ORDER BY p.stockQty ASC, p.name ASC
        """)
    List<Product> findLowStockProducts();

    long countByActiveTrue();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.active = true AND p.stockQty <= p.lowStockThreshold")
    long countLowStockActiveProducts();
}
