package com.svmart.inventory.dto;

import com.svmart.inventory.entity.StockLogType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class InventoryDtos {
    private InventoryDtos() {}

    public record RestockRequest(
            @NotNull UUID productId,
            UUID supplierId,
            @NotNull @Min(1) Integer quantity,
            @Size(max = 255) String note
    ) {}

    public record AdjustStockRequest(
            @NotNull UUID productId,
            @NotNull Integer changeQty,
            @Size(max = 255) String note
    ) {}

    public record ReturnStockRequest(
            @NotNull UUID productId,
            @NotNull @Min(1) Integer quantity,
            @Size(max = 255) String note
    ) {}

    public record StockLogResponse(
            UUID publicId,
            UUID productId,
            String productSku,
            String productName,
            UUID supplierId,
            String supplierName,
            UUID createdById,
            String createdByUsername,
            int changeQty,
            StockLogType type,
            String note,
            Instant createdAt
    ) {}
}
