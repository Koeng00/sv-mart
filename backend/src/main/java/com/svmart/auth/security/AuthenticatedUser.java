package com.svmart.auth.security;

import java.util.UUID;

public record AuthenticatedUser(Long userId, UUID publicId, String username) {}
