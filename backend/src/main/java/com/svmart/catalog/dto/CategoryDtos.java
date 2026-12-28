package com.svmart.catalog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class CategoryDtos {
    private CategoryDtos() {}

    public record CreateCategoryRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 255) String description
    ) {}

    public record UpdateCategoryRequest(
            @Size(max = 100) String name,
            @Size(max = 255) String description,
            Boolean active
    ) {}

    public record CategoryResponse(
            UUID publicId,
            String name,
            String description,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record PublicCategoryResponse(
            UUID publicId,
            String name,
            String description
    ) {}
}
