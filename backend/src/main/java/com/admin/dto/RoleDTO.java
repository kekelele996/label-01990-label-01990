package com.admin.dto;

import lombok.Data;
import lombok.EqualsAndHashCode;
import com.admin.common.PageQuery;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
import java.util.List;

@Data
public class RoleDTO {
    private Long id;
    
    @NotBlank(message = "角色编码不能为空")
    @Size(max = 50, message = "角色编码最大50个字符")
    private String roleCode;
    
    @NotBlank(message = "角色名称不能为空")
    @Size(max = 50, message = "角色名称最大50个字符")
    private String roleName;
    
    @Size(max = 255, message = "描述最大255个字符")
    private String description;
    
    private Integer status;
    private List<Long> permissionIds;

    @Data
    @EqualsAndHashCode(callSuper = true)
    public static class Query extends PageQuery {
        private String roleCode;
        private String roleName;
        private Integer status;
    }
}
