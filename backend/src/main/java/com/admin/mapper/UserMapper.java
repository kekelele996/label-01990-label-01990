package com.admin.mapper;

import com.admin.dto.UserDTO;
import com.admin.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface UserMapper {
    
    User selectById(@Param("id") Long id);
    
    User selectByUsername(@Param("username") String username);
    
    List<User> selectList(UserDTO.Query query);
    
    long selectCount(UserDTO.Query query);
    
    int insert(User user);
    
    int update(User user);
    
    int deleteById(@Param("id") Long id);
    
    int updateStatus(@Param("id") Long id, @Param("status") Integer status);
    
    List<String> selectPermissionsByUserId(@Param("userId") Long userId);
    
    long countAll();
    
    long countByDateRange(@Param("startDate") String startDate, @Param("endDate") String endDate);
}
