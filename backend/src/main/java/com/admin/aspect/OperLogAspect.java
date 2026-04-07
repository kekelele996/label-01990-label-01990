package com.admin.aspect;

import com.admin.annotation.OperLog;
import com.admin.common.Result;
import com.admin.dto.LoginRequest;
import com.admin.dto.LoginResponse;
import com.admin.dto.RegisterRequest;
import com.admin.security.SecurityUtils;
import com.admin.service.OperationLogService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import javax.servlet.http.HttpServletRequest;
import java.lang.reflect.Method;

@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class OperLogAspect {

    private final OperationLogService operationLogService;
    private final ObjectMapper objectMapper;

    @Around("@annotation(com.admin.annotation.OperLog)")
    public Object around(ProceedingJoinPoint point) throws Throwable {
        long startTime = System.currentTimeMillis();
        
        // 获取注解信息
        MethodSignature signature = (MethodSignature) point.getSignature();
        Method method = signature.getMethod();
        OperLog operLog = method.getAnnotation(OperLog.class);
        
        // 获取请求信息
        ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        HttpServletRequest request = attributes != null ? attributes.getRequest() : null;
        
        String ip = request != null ? getClientIp(request) : "unknown";
        String methodName = point.getTarget().getClass().getName() + "." + method.getName();
        String params = null;
        
        try {
            Object[] args = point.getArgs();
            if (args != null && args.length > 0) {
                params = objectMapper.writeValueAsString(args);
                if (params.length() > 2000) {
                    params = params.substring(0, 2000) + "...";
                }
            }
        } catch (Exception e) {
            log.warn("序列化参数失败", e);
        }

        Object result = null;
        int status = 1;
        String errorMsg = null;
        
        try {
            result = point.proceed();
            return result;
        } catch (Throwable e) {
            status = 0;
            errorMsg = e.getMessage();
            throw e;
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            
            Long userId = SecurityUtils.getCurrentUserId();
            String username = SecurityUtils.getCurrentUsername();
            
            // 登录/注册接口执行时 SecurityContext 中没有用户信息，需要从参数或返回值中提取
            if (username == null) {
                // 尝试从返回值中提取（登录成功后）
                if (result instanceof Result) {
                    Object data = ((Result<?>) result).getData();
                    if (data instanceof LoginResponse) {
                        LoginResponse loginResp = (LoginResponse) data;
                        if (loginResp.getUserInfo() != null) {
                            userId = loginResp.getUserInfo().getId();
                            username = loginResp.getUserInfo().getUsername();
                        }
                    }
                }
                // 尝试从请求参数中提取（注册等场景）
                if (username == null) {
                    Object[] args = point.getArgs();
                    if (args != null) {
                        for (Object arg : args) {
                            if (arg instanceof LoginRequest) {
                                username = ((LoginRequest) arg).getUsername();
                                break;
                            } else if (arg instanceof RegisterRequest) {
                                username = ((RegisterRequest) arg).getUsername();
                                break;
                            }
                        }
                    }
                }
            }
            
            operationLogService.log(userId, username, operLog.value(), methodName, params, ip, (int) duration, status, errorMsg);
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }
}
