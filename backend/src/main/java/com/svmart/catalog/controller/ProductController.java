package com.svmart.catalog.controller;

import com.svmart.auth.security.AuthenticatedUser;
import com.svmart.catalog.dto.ProductDtos.*;
import com.svmart.catalog.service.ProductService;
import com.svmart.common.api.ApiResponse;
import com.svmart.common.api.PageResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<PageResponse<ProductResponse>> list(
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(defaultValue = "false") boolean lowStockOnly,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "name") String sort
    ) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        return ApiResponse.ok(productService.listProducts(
                active, categoryId, lowStockOnly, search,
                PageRequest.of(safePage, safeSize, resolveSort(sort))
        ));
    }

    @GetMapping("/{publicId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<ProductResponse> get(@PathVariable UUID publicId) {
        return ApiResponse.ok(productService.getProduct(publicId));
    }

    @GetMapping("/sku/{sku}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<ProductResponse> getBySku(@PathVariable String sku) {
        return ApiResponse.ok(productService.getProductBySku(sku));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ProductResponse> create(
            @Valid @RequestBody CreateProductRequest request,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        return ApiResponse.ok(productService.createProduct(request, principal), "Product created");
    }

    @PatchMapping("/{publicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ProductResponse> update(
            @PathVariable UUID publicId,
            @Valid @RequestBody UpdateProductRequest request
    ) {
        return ApiResponse.ok(productService.updateProduct(publicId, request), "Product updated");
    }

    @DeleteMapping("/{publicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deactivate(@PathVariable UUID publicId) {
        productService.deactivateProduct(publicId);
        return ApiResponse.ok(null, "Product deactivated");
    }

    private Sort resolveSort(String sort) {
        return switch (sort == null ? "" : sort.toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "unitPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "unitPrice");
            case "stock_asc" -> Sort.by(Sort.Direction.ASC, "stockQty");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.ASC, "name");
        };
    }
}
