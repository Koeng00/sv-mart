package com.svmart.auth.dto;

import java.util.Set;
import java.util.UUID;

public record UserSummaryResponse(
        UUID publicId,
        String username,
        String fullName,
        String email,
        Set<String> roles,
        Set<String> permissions
) {
}
