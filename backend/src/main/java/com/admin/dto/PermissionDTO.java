package com.admin.dto;

import lombok.Data;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

@Data
public class PermissionDTO {
    private Long id;
    private Long parentId;
    
    @NotBlank(message = "权限编码不能为空")
    @Size(max = 100, message = "权限编码最大100个字符")
    private String permissionCode;
    
    @NotBlank(message = "权限名称不能为空")
    @Size(max = 50, message = "权限名称最大50个字符")
    private String permissionName;
    
    @NotBlank(message = "权限类型不能为空")
    private String permissionType;
    
    private String path;
    private String icon;
    private Integer sortOrder;
    private Integer status;
}
