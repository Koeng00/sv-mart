package com.svmart.catalog.controller;

import com.svmart.catalog.dto.CategoryDtos.*;
import com.svmart.catalog.service.CategoryService;
import com.svmart.common.api.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<List<CategoryResponse>> list(@RequestParam(required = false) Boolean active) {
        return ApiResponse.ok(categoryService.listCategories(active));
    }

    @GetMapping("/{publicId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<CategoryResponse> get(@PathVariable UUID publicId) {
        return ApiResponse.ok(categoryService.getCategory(publicId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CategoryResponse> create(@Valid @RequestBody CreateCategoryRequest request) {
        return ApiResponse.ok(categoryService.createCategory(request), "Category created");
    }

    @PatchMapping("/{publicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CategoryResponse> update(
            @PathVariable UUID publicId,
            @Valid @RequestBody UpdateCategoryRequest request
    ) {
        return ApiResponse.ok(categoryService.updateCategory(publicId, request), "Category updated");
    }

    @DeleteMapping("/{publicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deactivate(@PathVariable UUID publicId) {
        categoryService.deactivateCategory(publicId);
        return ApiResponse.ok(null, "Category deactivated");
    }
}
