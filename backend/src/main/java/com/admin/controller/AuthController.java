package com.admin.controller;

import com.admin.annotation.OperLog;
import com.admin.common.Result;
import com.admin.dto.LoginRequest;
import com.admin.dto.LoginResponse;
import com.admin.dto.RegisterRequest;
import com.admin.security.SecurityUtils;
import com.admin.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @OperLog(value = "用户注册", module = "认证")
    public Result<Void> register(@Valid @RequestBody RegisterRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        authService.register(request, ip);
        return Result.success("注册成功", null);
    }

    @PostMapping("/login")
    @OperLog(value = "用户登录", module = "认证")
    public Result<LoginResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        String ip = getClientIp(httpRequest);
        LoginResponse response = authService.login(request, ip);
        return Result.success("登录成功", response);
    }

    @PostMapping("/logout")
    @OperLog(value = "用户登出", module = "认证")
    public Result<Void> logout() {
        Long userId = SecurityUtils.getCurrentUserId();
        if (userId != null) {
            authService.logout(userId);
        }
        return Result.success("登出成功", null);
    }

    @GetMapping("/info")
    public Result<LoginResponse.UserInfo> getUserInfo() {
        Long userId = SecurityUtils.getCurrentUserId();
        LoginResponse.UserInfo userInfo = authService.getUserInfo(userId);
        return Result.success(userInfo);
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
