package com.admin.entity;

import lombok.Data;
import java.io.Serializable;
import java.time.LocalDateTime;

@Data
public class Announcement implements Serializable {
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private String title;
    private String content;
    private Integer type;
    private Integer status;
    private Integer isTop;
    private Long createdBy;
    private LocalDateTime publishTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // 关联字段
    private String creatorName;
}
