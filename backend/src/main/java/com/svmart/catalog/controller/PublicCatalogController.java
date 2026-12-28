package com.svmart.catalog.controller;

import com.svmart.catalog.dto.CategoryDtos.PublicCategoryResponse;
import com.svmart.catalog.dto.ProductDtos.PublicProductResponse;
import com.svmart.catalog.service.CategoryService;
import com.svmart.catalog.service.ProductService;
import com.svmart.common.api.ApiResponse;
import com.svmart.common.api.PageResponse;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicCatalogController {

    private final CategoryService categoryService;
    private final ProductService productService;

    public PublicCatalogController(CategoryService categoryService, ProductService productService) {
        this.categoryService = categoryService;
        this.productService = productService;
    }

    @GetMapping("/categories")
    public ApiResponse<List<PublicCategoryResponse>> listCategories() {
        return ApiResponse.ok(categoryService.listPublicCategories());
    }

    @GetMapping("/products")
    public ApiResponse<PageResponse<PublicProductResponse>> listProducts(
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "name") String sort
    ) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        Sort springSort = switch (sort == null ? "" : sort.toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "unitPrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "unitPrice");
            case "newest" -> Sort.by(Sort.Direction.DESC, "createdAt");
            default -> Sort.by(Sort.Direction.ASC, "name");
        };
        return ApiResponse.ok(productService.listPublicProducts(
                categoryId, search, PageRequest.of(safePage, safeSize, springSort)
        ));
    }

    @GetMapping("/products/{publicId}")
    public ApiResponse<PublicProductResponse> getProduct(@PathVariable UUID publicId) {
        return ApiResponse.ok(productService.getPublicProduct(publicId));
    }
}
