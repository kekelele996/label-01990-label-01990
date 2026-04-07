package com.admin.mapper;

import com.admin.dto.AnnouncementDTO;
import com.admin.entity.Announcement;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface AnnouncementMapper {
    
    Announcement selectById(@Param("id") Long id);
    
    List<Announcement> selectList(AnnouncementDTO.Query query);
    
    long selectCount(AnnouncementDTO.Query query);
    
    List<Announcement> selectLatest(@Param("limit") int limit);
    
    int insert(Announcement announcement);
    
    int update(Announcement announcement);
    
    int deleteById(@Param("id") Long id);
    
    int updateStatus(@Param("id") Long id, @Param("status") Integer status);
    
    int updateTop(@Param("id") Long id, @Param("isTop") Integer isTop);
    
    long countAll();
    
    long countByDateRange(@Param("startDate") String startDate, @Param("endDate") String endDate);
}
