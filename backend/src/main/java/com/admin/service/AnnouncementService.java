package com.admin.service;

import com.admin.common.PageResult;
import com.admin.dto.AnnouncementDTO;
import com.admin.entity.Announcement;
import com.admin.exception.BusinessException;
import com.admin.exception.ResourceNotFoundException;
import com.admin.mapper.AnnouncementMapper;
import com.admin.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnnouncementService {

    private final AnnouncementMapper announcementMapper;

    public PageResult<Announcement> getPage(AnnouncementDTO.Query query) {
        List<Announcement> list = announcementMapper.selectList(query);
        long total = announcementMapper.selectCount(query);
        return new PageResult<>(list, total, query.getPageNum(), query.getPageSize());
    }

    public Announcement getById(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告", id);
        }
        return announcement;
    }

    public List<Announcement> getLatest(int limit) {
        return announcementMapper.selectLatest(limit);
    }

    public void create(AnnouncementDTO dto) {
        Announcement announcement = new Announcement();
        announcement.setTitle(dto.getTitle());
        announcement.setContent(dto.getContent());
        announcement.setType(dto.getType() != null ? dto.getType() : 1);
        announcement.setStatus(dto.getStatus() != null ? dto.getStatus() : 0);
        announcement.setIsTop(dto.getIsTop() != null ? dto.getIsTop() : 0);
        announcement.setCreatedBy(SecurityUtils.getCurrentUserId());
        
        if (announcement.getStatus() == 1) {
            announcement.setPublishTime(LocalDateTime.now());
        }
        
        announcementMapper.insert(announcement);
        log.info("创建公告: {}", dto.getTitle());
    }

    public void update(Long id, AnnouncementDTO dto) {
        Announcement existing = announcementMapper.selectById(id);
        if (existing == null) {
            throw new ResourceNotFoundException("公告", id);
        }

        Announcement announcement = new Announcement();
        announcement.setId(id);
        announcement.setTitle(dto.getTitle());
        announcement.setContent(dto.getContent());
        announcement.setType(dto.getType());
        announcement.setStatus(dto.getStatus());
        announcement.setIsTop(dto.getIsTop());
        
        announcementMapper.update(announcement);
        log.info("更新公告: id={}", id);
    }

    public void delete(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告", id);
        }
        announcementMapper.deleteById(id);
        log.info("删除公告: id={}", id);
    }

    public void publish(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告", id);
        }
        announcementMapper.updateStatus(id, 1);
        log.info("发布公告: id={}", id);
    }

    public void unpublish(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告", id);
        }
        announcementMapper.updateStatus(id, 2);
        log.info("下架公告: id={}", id);
    }

    public void toggleTop(Long id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new ResourceNotFoundException("公告", id);
        }
        int newTop = announcement.getIsTop() == 1 ? 0 : 1;
        announcementMapper.updateTop(id, newTop);
        log.info("切换公告置顶: id={}, isTop={}", id, newTop);
    }
}
