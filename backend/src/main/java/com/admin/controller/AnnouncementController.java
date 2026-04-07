package com.admin.controller;

import com.admin.annotation.OperLog;
import com.admin.common.PageResult;
import com.admin.common.Result;
import com.admin.dto.AnnouncementDTO;
import com.admin.entity.Announcement;
import com.admin.service.AnnouncementService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/announcements")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementService announcementService;

    @GetMapping
    public Result<PageResult<Announcement>> getPage(AnnouncementDTO.Query query) {
        return Result.success(announcementService.getPage(query));
    }

    @GetMapping("/{id}")
    public Result<Announcement> getById(@PathVariable Long id) {
        return Result.success(announcementService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('announcement:add')")
    @OperLog("新增公告")
    public Result<Void> create(@Valid @RequestBody AnnouncementDTO dto) {
        announcementService.create(dto);
        return Result.success("创建成功", null);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('announcement:edit')")
    @OperLog("编辑公告")
    public Result<Void> update(@PathVariable Long id, @Valid @RequestBody AnnouncementDTO dto) {
        announcementService.update(id, dto);
        return Result.success("更新成功", null);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('announcement:delete')")
    @OperLog("删除公告")
    public Result<Void> delete(@PathVariable Long id) {
        announcementService.delete(id);
        return Result.success("删除成功", null);
    }

    @PutMapping("/{id}/publish")
    @PreAuthorize("hasAuthority('announcement:publish')")
    @OperLog("发布公告")
    public Result<Void> publish(@PathVariable Long id) {
        announcementService.publish(id);
        return Result.success("发布成功", null);
    }

    @PutMapping("/{id}/unpublish")
    @PreAuthorize("hasAuthority('announcement:publish')")
    @OperLog("下架公告")
    public Result<Void> unpublish(@PathVariable Long id) {
        announcementService.unpublish(id);
        return Result.success("下架成功", null);
    }

    @PutMapping("/{id}/top")
    @PreAuthorize("hasAuthority('announcement:edit')")
    @OperLog("切换公告置顶")
    public Result<Void> toggleTop(@PathVariable Long id) {
        announcementService.toggleTop(id);
        return Result.success("操作成功", null);
    }
}
