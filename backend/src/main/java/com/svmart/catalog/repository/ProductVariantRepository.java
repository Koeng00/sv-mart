// ProductVariantRepository.java
package com.svmart.catalog.repository;

import com.svmart.catalog.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    Optional<ProductVariant> findByPublicId(UUID publicId);
    Optional<ProductVariant> findBySkuIgnoreCase(String sku);
    Optional<ProductVariant> findByBarcode(String barcode);
    boolean existsBySkuIgnoreCase(String sku);
    boolean existsByBarcode(String barcode);
    List<ProductVariant> findAllByProduct_ProductId(Long productId);
}
