package com.svmart.users.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

public final class UserDtos {
    private UserDtos() {}

    public record CreateUserRequest(
            @NotBlank @Size(min = 3, max = 80) String username,
            @Email @Size(max = 255) String email,
            @NotBlank @Size(min = 8, max = 72) String password,
            @NotBlank @Size(max = 160) String fullName,
            @Size(max = 30) String phone,
            @NotEmpty Set<String> roles
    ) {}

    public record UpdateUserRequest(
            @Size(max = 160) String fullName,
            @Email @Size(max = 255) String email,
            @Size(max = 30) String phone,
            Set<String> roles
    ) {}

    public record UpdateUserStatusRequest(
            @NotNull Boolean active
    ) {}

    public record ResetPasswordRequest(
            @NotBlank @Size(min = 8, max = 72) String newPassword
    ) {}

    public record UserResponse(
            UUID publicId,
            String username,
            String email,
            String fullName,
            String phone,
            boolean active,
            List<String> roles,
            Instant lastLoginAt,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
