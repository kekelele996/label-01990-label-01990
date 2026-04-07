package com.admin.dto;

import lombok.Data;
import lombok.EqualsAndHashCode;
import com.admin.common.PageQuery;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

@Data
public class AnnouncementDTO {
    private Long id;
    
    @NotBlank(message = "标题不能为空")
    @Size(max = 200, message = "标题最大200个字符")
    private String title;
    
    @NotBlank(message = "内容不能为空")
    private String content;
    
    private Integer type;
    private Integer status;
    private Integer isTop;

    @Data
    @EqualsAndHashCode(callSuper = true)
    public static class Query extends PageQuery {
        private String title;
        private Integer type;
        private Integer status;
    }
}
