package com.admin.exception;

import lombok.Getter;

/**
 * 资源重复异常（唯一性冲突）
 */
@Getter
public class DuplicateResourceException extends RuntimeException {
    private final String fieldName;
    private final Object fieldValue;

    public DuplicateResourceException(String fieldName, Object fieldValue) {
        super(String.format("%s '%s' 已存在", fieldName, fieldValue));
        this.fieldName = fieldName;
        this.fieldValue = fieldValue;
    }
}
