package com.svmart.common.api;

import java.util.List;
import java.util.Map;

public record ApiError(
        String code,
        String message,
        List<FieldViolation> details,
        Map<String, Object> context
) {
    public record FieldViolation(String field, String message) {}

    public static ApiError of(String code, String message) {
        return new ApiError(code, message, null, null);
    }

    public static ApiError of(String code, String message, Map<String, Object> context) {
        return new ApiError(code, message, null, context);
    }

    public static ApiError validation(List<FieldViolation> details) {
        return new ApiError("VALIDATION_FAILED", "One or more fields are invalid", details, null);
    }
}
