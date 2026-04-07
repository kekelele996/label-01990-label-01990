package com.admin.mapper;

import com.admin.common.PageQuery;
import com.admin.entity.OperationLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface OperationLogMapper {
    
    int insert(OperationLog log);
    
    List<OperationLog> selectList(@Param("query") PageQuery query, 
                                   @Param("username") String username,
                                   @Param("operation") String operation,
                                   @Param("status") Integer status);
    
    long selectCount(@Param("username") String username,
                     @Param("operation") String operation,
                     @Param("status") Integer status);
    
    long countTodayLogin();
    
    List<OperationLog> selectLoginTrend(@Param("days") int days);
}
