package com.svmart.catalog.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public final class CatalogDtos {
    private CatalogDtos() {}

    public record CreateCategoryRequest(
            UUID parentPublicId,
            @NotBlank @Size(max = 120) String name,
            String description
    ) {}

    public record CategoryResponse(
            UUID publicId,
            UUID parentPublicId,
            String name,
            String description,
            boolean active
    ) {}

    public record CreateBrandRequest(
            @NotBlank @Size(max = 120) String name
    ) {}

    public record BrandResponse(
            UUID publicId,
            String name,
            boolean active
    ) {}

    public record UnitResponse(
            UUID publicId,
            String code,
            String name,
            boolean allowsFraction
    ) {}

    public record VariantInput(
            UUID unitPublicId,
            UUID imagePublicId,
            @NotBlank @Size(max = 80) String sku,
            @Size(max = 100) String barcode,
            @Size(max = 160) String variantName,
            @NotNull @DecimalMin("0.0000") BigDecimal retailPrice,
            @DecimalMin("0.0000") BigDecimal wholesalePrice,
            @DecimalMin("0.0001") BigDecimal wholesaleMinQuantity,
            @DecimalMin("0.0000") BigDecimal reorderLevel,
            boolean trackExpiry
    ) {}

    public record CreateProductRequest(
            @NotNull UUID categoryPublicId,
            UUID brandPublicId,
            UUID imagePublicId,
            @NotBlank @Size(max = 180) String name,
            String description,
            @NotEmpty List<VariantInput> variants
    ) {}

    public record VariantResponse(
            UUID publicId,
            String unitCode,
            UUID imagePublicId,
            String sku,
            String barcode,
            String variantName,
            BigDecimal retailPrice,
            BigDecimal wholesalePrice,
            BigDecimal wholesaleMinQuantity,
            BigDecimal reorderLevel,
            boolean trackExpiry,
            boolean active
    ) {}

    public record ProductResponse(
            UUID publicId,
            UUID categoryPublicId,
            String categoryName,
            UUID brandPublicId,
            String brandName,
            UUID imagePublicId,
            String name,
            String description,
            boolean active,
            List<VariantResponse> variants
    ) {}
}
