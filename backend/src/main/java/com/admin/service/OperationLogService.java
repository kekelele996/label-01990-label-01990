package com.admin.service;

import com.admin.common.PageQuery;
import com.admin.common.PageResult;
import com.admin.entity.OperationLog;
import com.admin.mapper.OperationLogMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class OperationLogService {

    private final OperationLogMapper operationLogMapper;

    public void log(Long userId, String username, String operation, String method, 
                    String params, String ip, int duration, int status, String errorMsg) {
        try {
            OperationLog operationLog = new OperationLog();
            operationLog.setUserId(userId);
            operationLog.setUsername(username);
            operationLog.setOperation(operation);
            operationLog.setMethod(method);
            operationLog.setParams(params);
            operationLog.setIp(ip);
            operationLog.setDuration(duration);
            operationLog.setStatus(status);
            operationLog.setErrorMsg(errorMsg);
            operationLogMapper.insert(operationLog);
        } catch (Exception e) {
            OperationLogService.log.error("记录操作日志失败", e);
        }
    }
    
    @Async
    public void logAsync(Long userId, String username, String operation, String method, 
                    String params, String ip, int duration, int status, String errorMsg) {
        log(userId, username, operation, method, params, ip, duration, status, errorMsg);
    }

    public PageResult<OperationLog> getPage(PageQuery query, String username, String operation, Integer status) {
        List<OperationLog> list = operationLogMapper.selectList(query, username, operation, status);
        long total = operationLogMapper.selectCount(username, operation, status);
        return new PageResult<>(list, total, query.getPageNum(), query.getPageSize());
    }
}
