package com.svmart.auth.security;

import java.util.List;
import java.util.UUID;

public record AuthenticatedUser(
        Long userId,
        UUID publicId,
        String username,
        int tokenVersion,
        List<String> roles
) {
    public AuthenticatedUser {
        roles = roles == null ? List.of() : List.copyOf(roles);
    }
}
