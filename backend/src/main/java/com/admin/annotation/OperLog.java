package com.admin.annotation;

import java.lang.annotation.*;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface OperLog {
    /** 操作描述 */
    String value() default "";

    /** 操作模块 */
    String module() default "";
}
