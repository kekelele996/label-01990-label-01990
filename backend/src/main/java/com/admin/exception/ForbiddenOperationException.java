package com.admin.exception;

/**
 * 禁止操作异常（业务规则不允许的操作）
 */
public class ForbiddenOperationException extends RuntimeException {

    public ForbiddenOperationException(String message) {
        super(message);
    }
}
