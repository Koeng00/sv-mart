package com.svmart.common.api;

import java.time.Instant;
import java.util.UUID;

public record ApiResponse<T> (
        boolean success,
        T data,
        ApiError error,
        ResponseMeta meta
) {
    public record ResponseMeta(Instant timestamp, String requestId, PageMeta pagination) { }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null,
                new ResponseMeta(Instant.now(), UUID.randomUUID().toString(), null));
    }

    public static <T> ApiResponse<T> ok(T data, PageMeta pagination) {
        return new ApiResponse<>(true, data, null,
                new ResponseMeta(Instant.now(), UUID.randomUUID().toString(), pagination));
    }

    public static <T> ApiResponse<Void> fail(ApiError error) {
        return new ApiResponse<>(false, null, error,
                new ResponseMeta(Instant.now(), UUID.randomUUID().toString(), null));
    }
}
