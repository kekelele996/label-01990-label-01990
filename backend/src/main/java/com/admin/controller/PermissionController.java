package com.admin.controller;

import com.admin.annotation.OperLog;
import com.admin.common.Result;
import com.admin.dto.PermissionDTO;
import com.admin.entity.Permission;
import com.admin.service.PermissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/permissions")
@RequiredArgsConstructor
public class PermissionController {

    private final PermissionService permissionService;

    @GetMapping("/tree")
    public Result<List<Permission>> getTree() {
        return Result.success(permissionService.getTree());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('system:permission')")
    public Result<Permission> getById(@PathVariable Long id) {
        return Result.success(permissionService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('system:permission:add')")
    @OperLog("新增权限")
    public Result<Void> create(@Valid @RequestBody PermissionDTO dto) {
        permissionService.create(dto);
        return Result.success("创建成功", null);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('system:permission:edit')")
    @OperLog("编辑权限")
    public Result<Void> update(@PathVariable Long id, @Valid @RequestBody PermissionDTO dto) {
        permissionService.update(id, dto);
        return Result.success("更新成功", null);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('system:permission:delete')")
    @OperLog("删除权限")
    public Result<Void> delete(@PathVariable Long id) {
        permissionService.delete(id);
        return Result.success("删除成功", null);
    }
}
