package com.svmart.media.dto;

import java.time.Instant;
import java.util.UUID;

public record FileAssetResponse(
        UUID publicId,
        String originalFilename,
        String mimeType,
        long fileSizeBytes,
        String url,
        Instant createdAt
) {}
