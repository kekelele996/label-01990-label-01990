package com.admin.controller;

import com.admin.annotation.OperLog;
import com.admin.common.PageResult;
import com.admin.common.Result;
import com.admin.dto.RoleDTO;
import com.admin.entity.Role;
import com.admin.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/roles")
@RequiredArgsConstructor
public class RoleController {

    private final RoleService roleService;

    @GetMapping
    @PreAuthorize("hasAuthority('system:role')")
    public Result<PageResult<Role>> getPage(RoleDTO.Query query) {
        return Result.success(roleService.getPage(query));
    }

    @GetMapping("/all")
    public Result<List<Role>> getAll() {
        return Result.success(roleService.getAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('system:role')")
    public Result<Role> getById(@PathVariable Long id) {
        return Result.success(roleService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('system:role:add')")
    @OperLog("新增角色")
    public Result<Void> create(@Valid @RequestBody RoleDTO dto) {
        roleService.create(dto);
        return Result.success("创建成功", null);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('system:role:edit')")
    @OperLog("编辑角色")
    public Result<Void> update(@PathVariable Long id, @Valid @RequestBody RoleDTO dto) {
        roleService.update(id, dto);
        return Result.success("更新成功", null);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('system:role:delete')")
    @OperLog("删除角色")
    public Result<Void> delete(@PathVariable Long id) {
        roleService.delete(id);
        return Result.success("删除成功", null);
    }

    @PutMapping("/{id}/permissions")
    @PreAuthorize("hasAuthority('system:role:assign')")
    @OperLog("分配角色权限")
    public Result<Void> assignPermissions(@PathVariable Long id, @RequestBody List<Long> permissionIds) {
        roleService.assignPermissions(id, permissionIds);
        return Result.success("权限分配成功", null);
    }

    @GetMapping("/{id}/permissions")
    @PreAuthorize("hasAuthority('system:role')")
    public Result<List<Long>> getRolePermissionIds(@PathVariable Long id) {
        return Result.success(roleService.getRolePermissionIds(id));
    }
}
