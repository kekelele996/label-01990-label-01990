-- ============================================
-- 后台管理系统 - 数据库初始化脚本
-- Database: MySQL 8.0+
-- Charset: utf8mb4
-- ============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS `admin_system` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `admin_system`;

-- ============================================
-- 1. 用户表
-- ============================================
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '用户ID',
    `username` VARCHAR(50) NOT NULL COMMENT '用户名',
    `password` VARCHAR(100) NOT NULL COMMENT '密码(BCrypt加密)',
    `nickname` VARCHAR(50) DEFAULT NULL COMMENT '昵称',
    `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
    `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
    `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用, 1-启用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_username` (`username`),
    KEY `idx_status` (`status`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ============================================
-- 2. 角色表
-- ============================================
DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '角色ID',
    `role_code` VARCHAR(50) NOT NULL COMMENT '角色编码',
    `role_name` VARCHAR(50) NOT NULL COMMENT '角色名称',
    `description` VARCHAR(255) DEFAULT NULL COMMENT '角色描述',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用, 1-启用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_role_code` (`role_code`),
    KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- ============================================
-- 3. 权限表
-- ============================================
DROP TABLE IF EXISTS `sys_permission`;
CREATE TABLE `sys_permission` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '权限ID',
    `parent_id` BIGINT DEFAULT 0 COMMENT '父级ID',
    `permission_code` VARCHAR(100) NOT NULL COMMENT '权限编码',
    `permission_name` VARCHAR(50) NOT NULL COMMENT '权限名称',
    `permission_type` VARCHAR(20) NOT NULL COMMENT '权限类型: menu-菜单, button-按钮',
    `path` VARCHAR(255) DEFAULT NULL COMMENT '路由路径',
    `icon` VARCHAR(100) DEFAULT NULL COMMENT '图标',
    `sort_order` INT NOT NULL DEFAULT 0 COMMENT '排序',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 0-禁用, 1-启用',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_permission_code` (`permission_code`),
    KEY `idx_parent_id` (`parent_id`),
    KEY `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='权限表';

-- ============================================
-- 4. 用户角色关联表
-- ============================================
DROP TABLE IF EXISTS `sys_user_role`;
CREATE TABLE `sys_user_role` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `role_id` BIGINT NOT NULL COMMENT '角色ID',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_user_role` (`user_id`, `role_id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_role_id` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户角色关联表';

-- ============================================
-- 5. 角色权限关联表
-- ============================================
DROP TABLE IF EXISTS `sys_role_permission`;
CREATE TABLE `sys_role_permission` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'ID',
    `role_id` BIGINT NOT NULL COMMENT '角色ID',
    `permission_id` BIGINT NOT NULL COMMENT '权限ID',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_role_permission` (`role_id`, `permission_id`),
    KEY `idx_role_id` (`role_id`),
    KEY `idx_permission_id` (`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色权限关联表';

-- ============================================
-- 6. 公告表
-- ============================================
DROP TABLE IF EXISTS `sys_announcement`;
CREATE TABLE `sys_announcement` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '公告ID',
    `title` VARCHAR(200) NOT NULL COMMENT '公告标题',
    `content` TEXT NOT NULL COMMENT '公告内容',
    `type` TINYINT NOT NULL DEFAULT 1 COMMENT '公告类型: 1-通知, 2-公告, 3-活动',
    `status` TINYINT NOT NULL DEFAULT 0 COMMENT '状态: 0-草稿, 1-已发布, 2-已下架',
    `is_top` TINYINT NOT NULL DEFAULT 0 COMMENT '是否置顶: 0-否, 1-是',
    `created_by` BIGINT NOT NULL COMMENT '创建人ID',
    `publish_time` DATETIME DEFAULT NULL COMMENT '发布时间',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    PRIMARY KEY (`id`),
    KEY `idx_status` (`status`),
    KEY `idx_type` (`type`),
    KEY `idx_is_top` (`is_top`),
    KEY `idx_created_by` (`created_by`),
    KEY `idx_publish_time` (`publish_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公告表';

-- ============================================
-- 7. 操作日志表
-- ============================================
DROP TABLE IF EXISTS `sys_operation_log`;
CREATE TABLE `sys_operation_log` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT '日志ID',
    `user_id` BIGINT DEFAULT NULL COMMENT '用户ID',
    `username` VARCHAR(50) DEFAULT NULL COMMENT '用户名',
    `operation` VARCHAR(100) NOT NULL COMMENT '操作描述',
    `method` VARCHAR(200) DEFAULT NULL COMMENT '请求方法',
    `params` TEXT DEFAULT NULL COMMENT '请求参数',
    `ip` VARCHAR(50) DEFAULT NULL COMMENT 'IP地址',
    `duration` INT DEFAULT NULL COMMENT '执行时长(ms)',
    `status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态: 0-失败, 1-成功',
    `error_msg` TEXT DEFAULT NULL COMMENT '错误信息',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    PRIMARY KEY (`id`),
    KEY `idx_user_id` (`user_id`),
    KEY `idx_status` (`status`),
    KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='操作日志表';

-- ============================================
-- 初始化数据
-- ============================================

-- 初始化超级管理员角色
INSERT INTO `sys_role` (`id`, `role_code`, `role_name`, `description`, `status`) VALUES
(1, 'SUPER_ADMIN', '超级管理员', '拥有系统所有权限', 1),
(2, 'ADMIN', '管理员', '拥有大部分管理权限', 1),
(3, 'USER', '普通用户', '普通用户权限', 1);

-- 初始化权限菜单
INSERT INTO `sys_permission` (`id`, `parent_id`, `permission_code`, `permission_name`, `permission_type`, `path`, `icon`, `sort_order`, `status`) VALUES
-- 一级菜单
(1, 0, 'dashboard', '首页', 'menu', '/dashboard', 'DashboardOutlined', 1, 1),
(2, 0, 'system', '系统管理', 'menu', '/system', 'SettingOutlined', 2, 1),
(3, 0, 'announcement', '公告管理', 'menu', '/announcement', 'NotificationOutlined', 3, 1),
(4, 0, 'log', '日志管理', 'menu', '/log', 'FileTextOutlined', 4, 1),

-- 系统管理子菜单
(21, 2, 'system:user', '用户管理', 'menu', '/system/user', 'UserOutlined', 1, 1),
(22, 2, 'system:role', '角色管理', 'menu', '/system/role', 'TeamOutlined', 2, 1),
(23, 2, 'system:permission', '权限管理', 'menu', '/system/permission', 'SafetyOutlined', 3, 1),

-- 用户管理按钮权限
(211, 21, 'system:user:add', '新增用户', 'button', NULL, NULL, 1, 1),
(212, 21, 'system:user:edit', '编辑用户', 'button', NULL, NULL, 2, 1),
(213, 21, 'system:user:delete', '删除用户', 'button', NULL, NULL, 3, 1),
(214, 21, 'system:user:assign', '分配角色', 'button', NULL, NULL, 4, 1),

-- 角色管理按钮权限
(221, 22, 'system:role:add', '新增角色', 'button', NULL, NULL, 1, 1),
(222, 22, 'system:role:edit', '编辑角色', 'button', NULL, NULL, 2, 1),
(223, 22, 'system:role:delete', '删除角色', 'button', NULL, NULL, 3, 1),
(224, 22, 'system:role:assign', '分配权限', 'button', NULL, NULL, 4, 1),

-- 权限管理按钮权限
(231, 23, 'system:permission:add', '新增权限', 'button', NULL, NULL, 1, 1),
(232, 23, 'system:permission:edit', '编辑权限', 'button', NULL, NULL, 2, 1),
(233, 23, 'system:permission:delete', '删除权限', 'button', NULL, NULL, 3, 1),

-- 公告管理按钮权限
(31, 3, 'announcement:add', '新增公告', 'button', NULL, NULL, 1, 1),
(32, 3, 'announcement:edit', '编辑公告', 'button', NULL, NULL, 2, 1),
(33, 3, 'announcement:delete', '删除公告', 'button', NULL, NULL, 3, 1),
(34, 3, 'announcement:publish', '发布公告', 'button', NULL, NULL, 4, 1),

-- 日志管理子菜单
(41, 4, 'log:operation', '操作日志', 'menu', '/log/operation', 'HistoryOutlined', 1, 1);

-- 初始化超级管理员用户 (密码: admin123)
-- BCrypt加密后的密码 (admin123 -> 使用 https://bcrypt-generator.com/ 生成)
INSERT INTO `sys_user` (`id`, `username`, `password`, `nickname`, `email`, `status`) VALUES
(1, 'admin', '$2a$10$7JB720yubVSZvUI0rEqK/.VqGOZTH.ulu33dHOiBE8ByOhJIrdAu2', '超级管理员', 'admin@example.com', 1);

-- 关联超级管理员角色
INSERT INTO `sys_user_role` (`user_id`, `role_id`) VALUES (1, 1);

-- 为超级管理员角色分配所有权限
INSERT INTO `sys_role_permission` (`role_id`, `permission_id`) 
SELECT 1, id FROM `sys_permission`;

-- 为管理员角色分配部分权限（排除权限管理）
INSERT INTO `sys_role_permission` (`role_id`, `permission_id`) 
SELECT 2, id FROM `sys_permission` WHERE `permission_code` NOT LIKE 'system:permission%';

-- 为普通用户角色分配基础权限
INSERT INTO `sys_role_permission` (`role_id`, `permission_id`) VALUES
(3, 1),  -- 首页
(3, 3);  -- 公告管理（只读）

-- 初始化示例公告
INSERT INTO `sys_announcement` (`title`, `content`, `type`, `status`, `is_top`, `created_by`, `publish_time`) VALUES
('欢迎使用后台管理系统', '<p>欢迎使用本后台管理系统！</p><p>本系统提供完整的用户管理、角色授权、公告管理等功能。</p>', 2, 1, 1, 1, NOW()),
('系统更新通知', '<p>系统将于本周末进行例行维护升级，届时可能会有短暂的服务中断。</p><p>给您带来的不便，敬请谅解！</p>', 1, 1, 0, 1, NOW()),
('新功能上线预告', '<p>我们即将推出全新的数据分析功能，敬请期待！</p>', 3, 0, 0, 1, NULL);

-- ============================================
-- 完成
-- ============================================
SELECT '数据库初始化完成！' AS message;
SELECT '默认管理员账号: admin' AS account;
SELECT '默认密码: admin123' AS password;
