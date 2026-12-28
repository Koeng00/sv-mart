package com.svmart.catalog.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class ProductDtos {
    private ProductDtos() {}

    public record CreateProductRequest(
            @NotNull UUID categoryId,
            @NotBlank @Size(max = 64) String sku,
            @NotBlank @Size(max = 150) String name,
            @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal unitPrice,
            @Min(0) Integer initialStock,
            @Min(0) Integer lowStockThreshold
    ) {}

    public record UpdateProductRequest(
            UUID categoryId,
            @Size(max = 64) String sku,
            @Size(max = 150) String name,
            @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal unitPrice,
            @Min(0) Integer lowStockThreshold,
            Boolean active
    ) {}

    public record ProductResponse(
            UUID publicId,
            UUID categoryId,
            String categoryName,
            String sku,
            String name,
            BigDecimal unitPrice,
            int stockQty,
            int lowStockThreshold,
            boolean lowStock,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record PublicProductResponse(
            UUID publicId,
            UUID categoryId,
            String categoryName,
            String sku,
            String name,
            BigDecimal unitPrice,
            int stockQty,
            boolean inStock
    ) {}
}
