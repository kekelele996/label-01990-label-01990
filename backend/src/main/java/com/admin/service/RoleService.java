package com.admin.service;

import com.admin.common.PageResult;
import com.admin.dto.RoleDTO;
import com.admin.entity.Role;
import com.admin.exception.BusinessException;
import com.admin.exception.DuplicateResourceException;
import com.admin.exception.ForbiddenOperationException;
import com.admin.exception.ResourceNotFoundException;
import com.admin.mapper.RoleMapper;
import com.admin.mapper.RolePermissionMapper;
import com.admin.mapper.UserRoleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RoleService {

    private final RoleMapper roleMapper;
    private final RolePermissionMapper rolePermissionMapper;
    private final UserRoleMapper userRoleMapper;

    public PageResult<Role> getPage(RoleDTO.Query query) {
        List<Role> list = roleMapper.selectList(query);
        long total = roleMapper.selectCount(query);
        
        // 填充权限ID
        for (Role role : list) {
            role.setPermissionIds(rolePermissionMapper.selectPermissionIdsByRoleId(role.getId()));
        }
        
        return new PageResult<>(list, total, query.getPageNum(), query.getPageSize());
    }

    public List<Role> getAll() {
        return roleMapper.selectAll();
    }

    public Role getById(Long id) {
        Role role = roleMapper.selectById(id);
        if (role == null) {
            throw new ResourceNotFoundException("角色", id);
        }
        role.setPermissionIds(rolePermissionMapper.selectPermissionIdsByRoleId(id));
        return role;
    }

    @Transactional
    public void create(RoleDTO dto) {
        // 检查角色编码
        if (roleMapper.selectByRoleCode(dto.getRoleCode()) != null) {
            throw new DuplicateResourceException("角色编码", dto.getRoleCode());
        }

        Role role = new Role();
        role.setRoleCode(dto.getRoleCode());
        role.setRoleName(dto.getRoleName());
        role.setDescription(dto.getDescription());
        role.setStatus(dto.getStatus() != null ? dto.getStatus() : 1);
        roleMapper.insert(role);

        // 分配权限
        if (dto.getPermissionIds() != null && !dto.getPermissionIds().isEmpty()) {
            rolePermissionMapper.batchInsert(role.getId(), dto.getPermissionIds());
        }

        log.info("创建角色: {}", dto.getRoleCode());
    }

    @Transactional
    public void update(Long id, RoleDTO dto) {
        Role existing = roleMapper.selectById(id);
        if (existing == null) {
            throw new ResourceNotFoundException("角色", id);
        }

        // 检查是否为系统角色
        if ("SUPER_ADMIN".equals(existing.getRoleCode())) {
            throw new ForbiddenOperationException("不能修改超级管理员角色");
        }

        // 检查角色编码唯一性
        Role byCode = roleMapper.selectByRoleCode(dto.getRoleCode());
        if (byCode != null && !byCode.getId().equals(id)) {
            throw new DuplicateResourceException("角色编码", dto.getRoleCode());
        }

        Role role = new Role();
        role.setId(id);
        role.setRoleCode(dto.getRoleCode());
        role.setRoleName(dto.getRoleName());
        role.setDescription(dto.getDescription());
        role.setStatus(dto.getStatus());
        roleMapper.update(role);

        // 更新权限
        if (dto.getPermissionIds() != null) {
            rolePermissionMapper.deleteByRoleId(id);
            if (!dto.getPermissionIds().isEmpty()) {
                rolePermissionMapper.batchInsert(id, dto.getPermissionIds());
            }
        }

        log.info("更新角色: id={}", id);
    }

    @Transactional
    public void delete(Long id) {
        Role role = roleMapper.selectById(id);
        if (role == null) {
            throw new ResourceNotFoundException("角色", id);
        }
        if ("SUPER_ADMIN".equals(role.getRoleCode())) {
            throw new ForbiddenOperationException("不能删除超级管理员角色");
        }

        // 检查是否有用户使用该角色
        if (userRoleMapper.countByRoleId(id) > 0) {
            throw new ForbiddenOperationException("该角色下存在用户，无法删除");
        }

        rolePermissionMapper.deleteByRoleId(id);
        roleMapper.deleteById(id);

        log.info("删除角色: id={}", id);
    }

    @Transactional
    public void assignPermissions(Long id, List<Long> permissionIds) {
        Role role = roleMapper.selectById(id);
        if (role == null) {
            throw new ResourceNotFoundException("角色", id);
        }

        rolePermissionMapper.deleteByRoleId(id);
        if (permissionIds != null && !permissionIds.isEmpty()) {
            rolePermissionMapper.batchInsert(id, permissionIds);
        }

        log.info("分配角色权限: roleId={}, permissionIds={}", id, permissionIds);
    }

    public List<Long> getRolePermissionIds(Long roleId) {
        return rolePermissionMapper.selectPermissionIdsByRoleId(roleId);
    }
}
