# 后台管理系统框架 - 项目设计文档

## 1. 系统架构

```mermaid
flowchart TD
    subgraph Frontend["前端 (React)"]
        A[登录/注册页] --> B[Redux Store]
        C[后台首页] --> B
        D[公告管理] --> B
        E[用户管理] --> B
        F[角色管理] --> B
        B --> G[Axios API Layer]
    end
    
    subgraph Backend["后端 (Spring Boot)"]
        G --> H[Controller Layer]
        H --> I[Service Layer]
        I --> J[Mapper Layer]
        J --> K[(MySQL)]
        I --> L[(Redis/Redisson)]
    end
    
    subgraph Security["安全层"]
        H --> M[JWT Filter]
        M --> N[权限校验]
    end
```

## 2. ER 图

```mermaid
erDiagram
    sys_user ||--o{ sys_user_role : has
    sys_role ||--o{ sys_user_role : has
    sys_role ||--o{ sys_role_permission : has
    sys_permission ||--o{ sys_role_permission : has
    sys_user ||--o{ sys_announcement : creates
    sys_user ||--o{ sys_operation_log : generates

    sys_user {
        bigint id PK
        varchar username UK
        varchar password
        varchar nickname
        varchar email
        varchar phone
        varchar avatar
        tinyint status
        datetime created_at
        datetime updated_at
    }
    
    sys_role {
        bigint id PK
        varchar role_code UK
        varchar role_name
        varchar description
        tinyint status
        datetime created_at
        datetime updated_at
    }
    
    sys_permission {
        bigint id PK
        bigint parent_id FK
        varchar permission_code UK
        varchar permission_name
        varchar permission_type
        varchar path
        varchar icon
        int sort_order
        tinyint status
        datetime created_at
        datetime updated_at
    }
    
    sys_user_role {
        bigint id PK
        bigint user_id FK
        bigint role_id FK
    }
    
    sys_role_permission {
        bigint id PK
        bigint role_id FK
        bigint permission_id FK
    }
    
    sys_announcement {
        bigint id PK
        varchar title
        text content
        tinyint type
        tinyint status
        tinyint is_top
        bigint created_by FK
        datetime publish_time
        datetime created_at
        datetime updated_at
    }
    
    sys_operation_log {
        bigint id PK
        bigint user_id FK
        varchar username
        varchar operation
        varchar method
        varchar params
        varchar ip
        int duration
        tinyint status
        varchar error_msg
        datetime created_at
    }
```

## 3. 接口清单

### 3.1 认证模块 (AuthController)
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |
| GET | /api/auth/info | 获取当前用户信息 |

### 3.2 用户管理 (UserController)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/users | 分页查询用户列表 |
| GET | /api/users/{id} | 获取用户详情 |
| POST | /api/users | 新增用户 |
| PUT | /api/users/{id} | 更新用户 |
| DELETE | /api/users/{id} | 删除用户 |
| PUT | /api/users/{id}/status | 更新用户状态 |
| PUT | /api/users/{id}/roles | 分配用户角色 |

### 3.3 角色管理 (RoleController)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/roles | 分页查询角色列表 |
| GET | /api/roles/all | 获取所有角色 |
| GET | /api/roles/{id} | 获取角色详情 |
| POST | /api/roles | 新增角色 |
| PUT | /api/roles/{id} | 更新角色 |
| DELETE | /api/roles/{id} | 删除角色 |
| PUT | /api/roles/{id}/permissions | 分配角色权限 |

### 3.4 权限管理 (PermissionController)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/permissions/tree | 获取权限树 |
| GET | /api/permissions/{id} | 获取权限详情 |
| POST | /api/permissions | 新增权限 |
| PUT | /api/permissions/{id} | 更新权限 |
| DELETE | /api/permissions/{id} | 删除权限 |

### 3.5 公告管理 (AnnouncementController)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/announcements | 分页查询公告列表 |
| GET | /api/announcements/{id} | 获取公告详情 |
| POST | /api/announcements | 新增公告 |
| PUT | /api/announcements/{id} | 更新公告 |
| DELETE | /api/announcements/{id} | 删除公告 |
| PUT | /api/announcements/{id}/publish | 发布公告 |
| PUT | /api/announcements/{id}/top | 置顶公告 |

### 3.6 首页统计 (DashboardController)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/dashboard/stats | 获取统计数据 |
| GET | /api/dashboard/trends | 获取趋势数据 |
| GET | /api/dashboard/announcements | 获取最新公告 |

### 3.7 操作日志 (OperationLogController)
| Method | Path | Description |
|--------|------|-------------|
| GET | /api/logs/operation | 分页查询操作日志 |

## 4. UI/UX 规范

### 4.1 色彩系统
```scss
// 主色调 - 科技蓝渐变
$primary-color: #1890ff;
$primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

// 功能色
$success-color: #52c41a;
$warning-color: #faad14;
$error-color: #ff4d4f;
$info-color: #1890ff;

// 中性色
$text-primary: #1f2937;
$text-secondary: #6b7280;
$text-disabled: #9ca3af;
$border-color: #e5e7eb;
$background-color: #f3f4f6;
$card-background: #ffffff;
```

### 4.2 字体规范
```scss
$font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$font-size-xs: 12px;
$font-size-sm: 14px;
$font-size-base: 16px;
$font-size-lg: 18px;
$font-size-xl: 20px;
$font-size-2xl: 24px;
$font-size-3xl: 30px;
```

### 4.3 间距系统
```scss
$spacing-xs: 4px;
$spacing-sm: 8px;
$spacing-md: 16px;
$spacing-lg: 24px;
$spacing-xl: 32px;
$spacing-2xl: 48px;
```

### 4.4 圆角规范
```scss
$border-radius-sm: 4px;
$border-radius-md: 8px;
$border-radius-lg: 12px;
$border-radius-xl: 16px;
$border-radius-full: 9999px;
```

### 4.5 阴影规范
```scss
$shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
$shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
$shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
$shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
```

### 4.6 动画规范
- 页面切换：Framer Motion fade + slide
- 卡片悬浮：scale(1.02) + shadow 增强
- 按钮交互：0.2s ease-in-out
- 数字滚动：CountUp 动画
- 列表加载：stagger 渐入效果
