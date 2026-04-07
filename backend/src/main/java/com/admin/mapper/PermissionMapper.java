package com.admin.mapper;

import com.admin.entity.Permission;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface PermissionMapper {
    
    Permission selectById(@Param("id") Long id);
    
    Permission selectByPermissionCode(@Param("permissionCode") String permissionCode);
    
    List<Permission> selectAll();
    
    List<Permission> selectByRoleId(@Param("roleId") Long roleId);
    
    List<Permission> selectByUserId(@Param("userId") Long userId);
    
    List<Permission> selectMenusByUserId(@Param("userId") Long userId);
    
    int insert(Permission permission);
    
    int update(Permission permission);
    
    int deleteById(@Param("id") Long id);
    
    int countByParentId(@Param("parentId") Long parentId);
}
