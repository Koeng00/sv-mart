package com.svmart.catalog.controller;

import com.svmart.catalog.dto.CatalogDtos.*;
import com.svmart.catalog.service.CatalogService;
import com.svmart.common.api.ApiResponse;
import com.svmart.common.api.PageMeta;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    @PostMapping("/categories")
    @PreAuthorize("hasAuthority('PRODUCT_MANAGE')")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(@Valid @RequestBody CreateCategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(catalogService.createCategory(req)));
    }

    @GetMapping("/categories")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listCategories()));
    }

    @PostMapping("/brands")
    @PreAuthorize("hasAuthority('PRODUCT_MANAGE')")
    public ResponseEntity<ApiResponse<BrandResponse>> createBrand(@Valid @RequestBody CreateBrandRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(catalogService.createBrand(req)));
    }

    @GetMapping("/brands")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ApiResponse<List<BrandResponse>>> listBrands() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listBrands()));
    }

    @GetMapping("/units")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ApiResponse<List<UnitResponse>>> listUnits() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.listUnits()));
    }

    @PostMapping("/products")
    @PreAuthorize("hasAuthority('PRODUCT_MANAGE')")
    public ResponseEntity<ApiResponse<ProductResponse>> createProduct(@Valid @RequestBody CreateProductRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(catalogService.createProduct(req)));
    }

    @GetMapping("/products")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ApiResponse<List<ProductResponse>>> listProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<ProductResponse> result = catalogService.listProducts(
                PageRequest.of(page, Math.min(size, 100), Sort.by("productId").descending()));
        var meta = new PageMeta(result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
        return ResponseEntity.ok(ApiResponse.ok(result.getContent(), meta));
    }

    @GetMapping("/products/{publicId}")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ApiResponse<ProductResponse>> getProduct(@PathVariable UUID publicId) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getProductByPublicId(publicId)));
    }

    @GetMapping("/variants/barcode/{barcode}")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ApiResponse<VariantResponse>> findByBarcode(@PathVariable String barcode) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.findVariantByBarcode(barcode)));
    }
}
