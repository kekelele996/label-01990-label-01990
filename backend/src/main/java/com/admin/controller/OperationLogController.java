package com.admin.controller;

import com.admin.common.PageQuery;
import com.admin.common.PageResult;
import com.admin.common.Result;
import com.admin.entity.OperationLog;
import com.admin.service.OperationLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/logs")
@RequiredArgsConstructor
public class OperationLogController {

    private final OperationLogService operationLogService;

    @GetMapping("/operation")
    @PreAuthorize("hasAuthority('log:operation')")
    public Result<PageResult<OperationLog>> getPage(
            PageQuery query,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String operation,
            @RequestParam(required = false) Integer status) {
        return Result.success(operationLogService.getPage(query, username, operation, status));
    }
}
