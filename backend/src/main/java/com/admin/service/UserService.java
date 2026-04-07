package com.admin.service;

import com.admin.common.PageResult;
import com.admin.dto.UserDTO;
import com.admin.entity.Role;
import com.admin.entity.User;
import com.admin.exception.BusinessException;
import com.admin.exception.DuplicateResourceException;
import com.admin.exception.ForbiddenOperationException;
import com.admin.exception.ResourceNotFoundException;
import com.admin.mapper.RoleMapper;
import com.admin.mapper.UserMapper;
import com.admin.mapper.UserRoleMapper;
import com.admin.security.TokenCacheService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserService {

    private final UserMapper userMapper;
    private final RoleMapper roleMapper;
    private final UserRoleMapper userRoleMapper;
    private final PasswordEncoder passwordEncoder;
    private final TokenCacheService tokenCacheService;

    public PageResult<User> getPage(UserDTO.Query query) {
        List<User> list = userMapper.selectList(query);
        long total = userMapper.selectCount(query);
        
        // 填充角色信息
        for (User user : list) {
            user.setRoles(roleMapper.selectByUserId(user.getId()));
            user.setPassword(null); // 不返回密码
        }
        
        return new PageResult<>(list, total, query.getPageNum(), query.getPageSize());
    }

    public User getById(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("用户", id);
        }
        user.setRoles(roleMapper.selectByUserId(id));
        user.setPassword(null);
        return user;
    }

    @Transactional
    public void create(UserDTO dto) {
        // 检查用户名
        if (userMapper.selectByUsername(dto.getUsername()) != null) {
            throw new DuplicateResourceException("用户名", dto.getUsername());
        }

        User user = new User();
        user.setUsername(dto.getUsername());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setNickname(dto.getNickname());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());
        user.setAvatar(dto.getAvatar());
        user.setStatus(dto.getStatus() != null ? dto.getStatus() : 1);
        userMapper.insert(user);

        // 分配角色
        if (dto.getRoleIds() != null && !dto.getRoleIds().isEmpty()) {
            userRoleMapper.batchInsert(user.getId(), dto.getRoleIds());
        }

        log.info("创建用户: {}", dto.getUsername());
    }

    @Transactional
    public void update(Long id, UserDTO dto) {
        User existing = userMapper.selectById(id);
        if (existing == null) {
            throw new ResourceNotFoundException("用户", id);
        }

        // 不允许修改admin用户名
        if ("admin".equals(existing.getUsername()) && !existing.getUsername().equals(dto.getUsername())) {
            throw new ForbiddenOperationException("不能修改超级管理员用户名");
        }

        User user = new User();
        user.setId(id);
        user.setNickname(dto.getNickname());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());
        user.setAvatar(dto.getAvatar());
        user.setStatus(dto.getStatus());
        
        if (StringUtils.hasText(dto.getPassword())) {
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        
        userMapper.update(user);

        // 更新角色
        if (dto.getRoleIds() != null) {
            userRoleMapper.deleteByUserId(id);
            if (!dto.getRoleIds().isEmpty()) {
                userRoleMapper.batchInsert(id, dto.getRoleIds());
            }
            // 清除权限缓存
            tokenCacheService.removePermissions(id);
        }

        log.info("更新用户: id={}", id);
    }

    @Transactional
    public void delete(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("用户", id);
        }
        if ("admin".equals(user.getUsername())) {
            throw new ForbiddenOperationException("不能删除超级管理员");
        }

        userRoleMapper.deleteByUserId(id);
        userMapper.deleteById(id);
        tokenCacheService.clearUserCache(id);

        log.info("删除用户: id={}", id);
    }

    public void updateStatus(Long id, Integer status) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("用户", id);
        }
        if ("admin".equals(user.getUsername())) {
            throw new ForbiddenOperationException("不能禁用超级管理员");
        }

        userMapper.updateStatus(id, status);
        if (status == 0) {
            tokenCacheService.clearUserCache(id);
        }

        log.info("更新用户状态: id={}, status={}", id, status);
    }

    @Transactional
    public void assignRoles(Long id, List<Long> roleIds) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("用户", id);
        }

        userRoleMapper.deleteByUserId(id);
        if (roleIds != null && !roleIds.isEmpty()) {
            userRoleMapper.batchInsert(id, roleIds);
        }
        tokenCacheService.removePermissions(id);

        log.info("分配用户角色: userId={}, roleIds={}", id, roleIds);
    }

    public List<Long> getUserRoleIds(Long userId) {
        return userRoleMapper.selectRoleIdsByUserId(userId);
    }
}
