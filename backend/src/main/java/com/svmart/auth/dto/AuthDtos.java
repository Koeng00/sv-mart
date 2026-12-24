package com.svmart.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Size(max = 80) String username,
            @NotBlank @Size(max = 72) String password
    ) {}

    public record RefreshRequest(
            @NotBlank @Size(max = 128) String refreshToken
    ) {}

    public record UserSummary(
            UUID publicId,
            String username,
            String fullName,
            List<String> roles
    ) {}

    public record AuthTokenResponse(
            String accessToken,
            String refreshToken,
            UserSummary user
    ) {}
}