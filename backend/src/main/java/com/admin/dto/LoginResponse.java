package com.admin.dto;

import com.admin.entity.Permission;
import lombok.Data;
import java.util.List;

@Data
public class LoginResponse {
    private String token;
    private String refreshToken;
    private Long expiresIn;
    private UserInfo userInfo;

    @Data
    public static class UserInfo {
        private Long id;
        private String username;
        private String nickname;
        private String email;
        private String phone;
        private String avatar;
        private List<String> roles;
        private List<String> permissions;
        private List<Permission> menus;
    }
}
