package com.svmart.inventory.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class SupplierDtos {
    private SupplierDtos() {}

    public record CreateSupplierRequest(
            @NotBlank @Size(max = 150) String name,
            @Size(max = 30) String contactPhone,
            @Email @Size(max = 120) String email
    ) {}

    public record UpdateSupplierRequest(
            @Size(max = 150) String name,
            @Size(max = 30) String contactPhone,
            @Email @Size(max = 120) String email,
            Boolean active
    ) {}

    public record SupplierResponse(
            UUID publicId,
            String name,
            String contactPhone,
            String email,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
