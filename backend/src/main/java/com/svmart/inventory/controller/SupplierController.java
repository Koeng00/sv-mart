package com.svmart.inventory.controller;

import com.svmart.common.api.ApiResponse;
import com.svmart.common.api.PageResponse;
import com.svmart.inventory.dto.SupplierDtos.*;
import com.svmart.inventory.service.SupplierService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/suppliers")
public class SupplierController {

    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<PageResponse<SupplierResponse>> list(
            @RequestParam(required = false) Boolean active,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        return ApiResponse.ok(supplierService.listSuppliers(
                active, search, PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "name"))
        ));
    }

    @GetMapping("/{publicId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<SupplierResponse> get(@PathVariable UUID publicId) {
        return ApiResponse.ok(supplierService.getSupplier(publicId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SupplierResponse> create(@Valid @RequestBody CreateSupplierRequest request) {
        return ApiResponse.ok(supplierService.createSupplier(request), "Supplier created");
    }

    @PatchMapping("/{publicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SupplierResponse> update(
            @PathVariable UUID publicId,
            @Valid @RequestBody UpdateSupplierRequest request
    ) {
        return ApiResponse.ok(supplierService.updateSupplier(publicId, request), "Supplier updated");
    }

    @DeleteMapping("/{publicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deactivate(@PathVariable UUID publicId) {
        supplierService.deactivateSupplier(publicId);
        return ApiResponse.ok(null, "Supplier deactivated");
    }
}
