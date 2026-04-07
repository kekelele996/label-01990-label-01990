package com.admin.service;

import com.admin.dto.PermissionDTO;
import com.admin.entity.Permission;
import com.admin.exception.BusinessException;
import com.admin.mapper.PermissionMapper;
import com.admin.mapper.RolePermissionMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PermissionService {

    private final PermissionMapper permissionMapper;
    private final RolePermissionMapper rolePermissionMapper;

    public List<Permission> getTree() {
        List<Permission> all = permissionMapper.selectAll();
        return buildTree(all);
    }

    public Permission getById(Long id) {
        Permission permission = permissionMapper.selectById(id);
        if (permission == null) {
            throw new BusinessException("权限不存在");
        }
        return permission;
    }

    @Transactional
    public void create(PermissionDTO dto) {
        // 检查权限编码
        if (permissionMapper.selectByPermissionCode(dto.getPermissionCode()) != null) {
            throw new BusinessException("权限编码已存在");
        }

        Permission permission = new Permission();
        permission.setParentId(dto.getParentId() != null ? dto.getParentId() : 0L);
        permission.setPermissionCode(dto.getPermissionCode());
        permission.setPermissionName(dto.getPermissionName());
        permission.setPermissionType(dto.getPermissionType());
        permission.setPath(dto.getPath());
        permission.setIcon(dto.getIcon());
        permission.setSortOrder(dto.getSortOrder() != null ? dto.getSortOrder() : 0);
        permission.setStatus(dto.getStatus() != null ? dto.getStatus() : 1);
        permissionMapper.insert(permission);

        log.info("创建权限: {}", dto.getPermissionCode());
    }

    @Transactional
    public void update(Long id, PermissionDTO dto) {
        Permission existing = permissionMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("权限不存在");
        }

        // 检查权限编码唯一性
        Permission byCode = permissionMapper.selectByPermissionCode(dto.getPermissionCode());
        if (byCode != null && !byCode.getId().equals(id)) {
            throw new BusinessException("权限编码已存在");
        }

        // 不能将自己设为父级
        if (dto.getParentId() != null && dto.getParentId().equals(id)) {
            throw new BusinessException("不能将自己设为父级");
        }

        Permission permission = new Permission();
        permission.setId(id);
        permission.setParentId(dto.getParentId());
        permission.setPermissionCode(dto.getPermissionCode());
        permission.setPermissionName(dto.getPermissionName());
        permission.setPermissionType(dto.getPermissionType());
        permission.setPath(dto.getPath());
        permission.setIcon(dto.getIcon());
        permission.setSortOrder(dto.getSortOrder());
        permission.setStatus(dto.getStatus());
        permissionMapper.update(permission);

        log.info("更新权限: id={}", id);
    }

    @Transactional
    public void delete(Long id) {
        Permission permission = permissionMapper.selectById(id);
        if (permission == null) {
            throw new BusinessException("权限不存在");
        }

        // 检查是否有子权限
        if (permissionMapper.countByParentId(id) > 0) {
            throw new BusinessException("存在子权限，无法删除");
        }

        // 检查是否有角色使用该权限
        if (rolePermissionMapper.countByPermissionId(id) > 0) {
            throw new BusinessException("该权限已被角色使用，无法删除");
        }

        permissionMapper.deleteById(id);

        log.info("删除权限: id={}", id);
    }

    private List<Permission> buildTree(List<Permission> permissions) {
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
