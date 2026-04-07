package com.admin.mapper;

import com.admin.dto.RoleDTO;
import com.admin.entity.Role;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RoleMapper {
    
    Role selectById(@Param("id") Long id);
    
    Role selectByRoleCode(@Param("roleCode") String roleCode);
    
    List<Role> selectList(RoleDTO.Query query);
    
    long selectCount(RoleDTO.Query query);
    
    List<Role> selectAll();
    
    List<Role> selectByUserId(@Param("userId") Long userId);
    
    int insert(Role role);
    
    int update(Role role);
    
    int deleteById(@Param("id") Long id);
    
    long countAll();
}
