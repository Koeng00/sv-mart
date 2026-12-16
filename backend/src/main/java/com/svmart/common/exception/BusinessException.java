package com.svmart.common.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

import java.util.Map;

@Getter
public class BusinessException extends RuntimeException {

    private final String code;
    private final HttpStatus status;
    private final Map<String, Object> context;

    public BusinessException(String code,String message, HttpStatus status) {
        this(code, message, status, null);
    }

    public BusinessException(String code, String message,HttpStatus status, Map<String, Object> context) {
        super(message);
        this.code = code;
        this.status = status;
        this.context = context;
    }
}
