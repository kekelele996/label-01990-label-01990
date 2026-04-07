package com.admin.service;

import com.admin.dto.LoginRequest;
import com.admin.dto.LoginResponse;
import com.admin.dto.RegisterRequest;
import com.admin.entity.Permission;
import com.admin.entity.Role;
import com.admin.entity.User;
import com.admin.exception.BusinessException;
import com.admin.mapper.*;
import com.admin.security.JwtTokenProvider;
import com.admin.security.TokenCacheService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserMapper userMapper;
    private final RoleMapper roleMapper;
    private final PermissionMapper permissionMapper;
    private final UserRoleMapper userRoleMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final TokenCacheService tokenCacheService;

    @Transactional
    public void register(RegisterRequest request, String ip) {
        // 检查用户名是否存在
        if (userMapper.selectByUsername(request.getUsername()) != null) {
            throw new BusinessException("用户名已存在");
        }

        // 创建用户
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setNickname(request.getNickname() != null ? request.getNickname() : request.getUsername());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setStatus(1);
        userMapper.insert(user);

        // 分配默认角色（普通用户）
        userRoleMapper.insert(user.getId(), 3L);
        
        log.info("用户注册成功: {}, userId: {}", request.getUsername(), user.getId());
    }

    public LoginResponse login(LoginRequest request, String ip) {
        // 查询用户
        User user = userMapper.selectByUsername(request.getUsername());
        if (user == null) {
            throw new BusinessException("用户名或密码错误");
        }

        // 验证密码
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BusinessException("用户名或密码错误");
        }

        // 检查状态
        if (user.getStatus() != 1) {
            throw new BusinessException("账号已被禁用");
        }

        // 生成Token
        String token = tokenProvider.generateToken(user.getId(), user.getUsername());
        String refreshToken = tokenProvider.generateRefreshToken(user.getId());

        // 获取用户权限
        List<String> permissions = userMapper.selectPermissionsByUserId(user.getId());
        List<Role> roles = roleMapper.selectByUserId(user.getId());
        List<Permission> menus = buildMenuTree(permissionMapper.selectMenusByUserId(user.getId()));

        // 缓存Token和权限
        tokenCacheService.cacheToken(user.getId(), token);
        tokenCacheService.cachePermissions(user.getId(), permissions);

        // 构建响应
        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setRefreshToken(refreshToken);
        response.setExpiresIn(tokenProvider.getExpiration());

        LoginResponse.UserInfo userInfo = new LoginResponse.UserInfo();
        userInfo.setId(user.getId());
        userInfo.setUsername(user.getUsername());
        userInfo.setNickname(user.getNickname());
        userInfo.setEmail(user.getEmail());
        userInfo.setPhone(user.getPhone());
        userInfo.setAvatar(user.getAvatar());
        userInfo.setRoles(roles.stream().map(Role::getRoleCode).collect(Collectors.toList()));
        userInfo.setPermissions(permissions);
        userInfo.setMenus(menus);
        response.setUserInfo(userInfo);

        log.info("用户登录成功: {}", user.getUsername());
        return response;
    }

    public void logout(Long userId) {
        tokenCacheService.clearUserCache(userId);
        log.info("用户登出: userId={}", userId);
    }

    public LoginResponse.UserInfo getUserInfo(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }

        List<String> permissions = userMapper.selectPermissionsByUserId(userId);
        List<Role> roles = roleMapper.selectByUserId(userId);
        List<Permission> menus = buildMenuTree(permissionMapper.selectMenusByUserId(userId));

        LoginResponse.UserInfo userInfo = new LoginResponse.UserInfo();
        userInfo.setId(user.getId());
        userInfo.setUsername(user.getUsername());
        userInfo.setNickname(user.getNickname());
        userInfo.setEmail(user.getEmail());
        userInfo.setPhone(user.getPhone());
        userInfo.setAvatar(user.getAvatar());
        userInfo.setRoles(roles.stream().map(Role::getRoleCode).collect(Collectors.toList()));
        userInfo.setPermissions(permissions);
        userInfo.setMenus(menus);

        return userInfo;
    }

    private List<Permission> buildMenuTree(List<Permission> permissions) {
        List<Permission> tree = new ArrayList<>();
        for (Permission permission : permissions) {
            if (permission.getParentId() == 0) {
                permission.setChildren(getChildren(permission.getId(), permissions));
                tree.add(permission);
            }
        }
        return tree;
    }

    private List<Permission> getChildren(Long parentId, List<Permission> permissions) {
        List<Permission> children = new ArrayList<>();
        for (Permission permission : permissions) {
            if (permission.getParentId().equals(parentId)) {
                permission.setChildren(getChildren(permission.getId(), permissions));
                children.add(permission);
            }
        }
        return children;
    }
}
