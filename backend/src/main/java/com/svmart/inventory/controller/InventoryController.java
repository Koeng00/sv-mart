package com.svmart.inventory.controller;

import com.svmart.auth.security.AuthenticatedUser;
import com.svmart.catalog.dto.ProductDtos.ProductResponse;
import com.svmart.common.api.ApiResponse;
import com.svmart.common.api.PageResponse;
import com.svmart.inventory.dto.InventoryDtos.*;
import com.svmart.inventory.entity.StockLogType;
import com.svmart.inventory.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @PostMapping("/restock")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<StockLogResponse> restock(
            @Valid @RequestBody RestockRequest request,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        return ApiResponse.ok(inventoryService.restock(request, principal), "Product restocked");
    }

    @PostMapping("/adjust")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<StockLogResponse> adjust(
            @Valid @RequestBody AdjustStockRequest request,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        return ApiResponse.ok(inventoryService.adjust(request, principal), "Stock adjusted");
    }

    @PostMapping("/return")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<StockLogResponse> recordReturn(
            @Valid @RequestBody ReturnStockRequest request,
            @AuthenticationPrincipal AuthenticatedUser principal
    ) {
        return ApiResponse.ok(inventoryService.recordReturn(request, principal), "Stock return recorded");
    }

    @GetMapping("/stock-logs")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<PageResponse<StockLogResponse>> listStockLogs(
            @RequestParam(required = false) UUID productId,
            @RequestParam(required = false) StockLogType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        return ApiResponse.ok(inventoryService.listStockLogs(
                productId, type, from, to,
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"))
        ));
    }

    @GetMapping("/low-stock")
    @PreAuthorize("hasAnyRole('ADMIN', 'CASHIER')")
    public ApiResponse<List<ProductResponse>> lowStock() {
        return ApiResponse.ok(inventoryService.listLowStockProducts());
    }
}
