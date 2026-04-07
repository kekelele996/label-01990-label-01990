# 后台管理系统 Admin System

一个基于 Spring Boot 2.0 + React 18 + Ant Design 5 的现代化后台管理系统，采用前后端分离架构，支持完整的 RBAC 权限管理。

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Java 8, Spring Boot 2.0.9, MyBatis (XML Mapper), Spring Security, JWT, Redisson |
| 前端 | React 18, Redux Toolkit + Redux Persist, Ant Design 5, Framer Motion, tsparticles |
| 数据库 | MySQL 8.0, Redis 7 |
| 部署 | Docker, Docker Compose, Nginx |

## ✨ 功能模块

### 认证与授权
- 用户注册 / 登录 / 登出
- JWT + Redis 双重认证，Token 自动缓存与过期清理
- 基于 RBAC 的权限控制，支持菜单权限和按钮权限
- Spring Security 方法级别权限校验（`@PreAuthorize`）

### 系统管理
- **用户管理**：用户列表分页查询、新增/编辑/删除用户、启用/禁用状态切换、角色分配
- **角色管理**：角色 CRUD、权限树分配、角色编码唯一性校验、系统角色保护（超级管理员不可删改）
- **权限管理**：权限树展示、支持菜单和按钮两种类型、父子级权限关联、排序控制

### 公告管理
- 公告 CRUD，支持通知/公告/活动三种类型
- 发布/下架状态流转
- 置顶功能
- 首页最新公告展示

### 仪表盘
- 用户总数、角色数量、公告数量、今日登录等统计卡片
- 最新公告列表
- 快捷操作入口

### 操作日志
- 基于 AOP 自动记录业务操作日志（`@OperLog` 注解）
- 记录操作人、请求方法、参数、IP、耗时、状态
- 支持按用户名/操作/状态筛选查询

### 前端特性
- 深色主题 + 玻璃态设计
- 粒子动画登录页
- 页面切换动画（Framer Motion）
- 操作成功/失败反馈动画
- 响应式布局

## 🚀 快速开始

### 方式一：Docker Compose 一键部署

#### 前置要求
- Docker 20.10+
- Docker Compose 2.0+

```bash
# 克隆项目
git clone <repository-url>
cd admin-system

# 构建并启动所有服务
docker-compose up -d --build

# 查看服务运行状态
docker-compose ps

# 查看服务日志
docker-compose logs -f

# 停止所有服务
docker-compose down

# 停止并删除数据卷（会清除数据库数据）
docker-compose down -v
```

#### 服务端口

| 服务 | 地址 |
|------|------|
| 前端 | http://localhost:8081 |
| 后端 API | http://localhost:9999 |
| MySQL | localhost:3307 |
| Redis | localhost:6379 |


### 方式二：本地开发环境

#### 前置要求

| 工具 | 版本要求 | 说明 |
|------|---------|------|
| JDK | 1.8 | 后端编译运行 |
| Maven | 3.6+ | 后端依赖管理 |
| Node.js | 16+ | 前端编译运行 |
| npm | 8+ | 前端包管理 |
| MySQL | 8.0 | 数据库 |
| Redis | 6.0+ | 缓存 |

#### 第一步：初始化数据库

1. 启动 MySQL 服务，创建数据库并导入初始化脚本：

```bash
mysql -u root -p < database/schema.sql
```

脚本会自动创建 `admin_system` 数据库、所有表结构，并插入初始数据（管理员账号、角色、权限、示例公告）。

2. 启动 Redis 服务（默认端口 6379，无密码）。

#### 第二步：启动后端

1. 确认 `backend/src/main/resources/application.yml` 中的数据库和 Redis 连接配置：

```yaml
# 默认配置，如果本地环境不同请修改对应的环境变量或直接修改配置
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/admin_system?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: root
    password: root123456
  redis:
    host: localhost
    port: 6379
```

如果你的 MySQL 密码或端口不同，可以通过环境变量覆盖：

```bash
export MYSQL_HOST=localhost
export MYSQL_PORT=3306
export MYSQL_USER=root
export MYSQL_PASSWORD=your_password
export REDIS_HOST=localhost
export REDIS_PORT=6379
```

2. 编译并启动：

```bash
cd backend
mvn clean package -DskipTests
mvn spring-boot:run
```

后端启动后监听 `http://localhost:9999`。

#### 第三步：启动前端

```bash
cd frontend-admin
npm install
npm run dev
```

前端开发服务器默认启动在 `http://localhost:5173`，已配置代理将 `/api` 请求转发到后端 `http://localhost:9999`。

### 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 超级管理员 | admin | admin123 |

登录后可在「系统管理 > 用户管理」中创建更多用户并分配角色。

## 📁 项目结构

```
├── backend/                    # 后端 Spring Boot 项目
│   ├── src/main/java/com/admin/
│   │   ├── annotation/         # 自定义注解（@OperLog 操作日志）
│   │   ├── aspect/             # AOP 切面（操作日志记录）
│   │   ├── common/             # 通用类（Result, PageQuery, PageResult）
│   │   ├── config/             # 配置类（Security, Redis, Async）
│   │   ├── controller/         # REST 控制器
│   │   ├── dto/                # 数据传输对象
│   │   ├── entity/             # 数据库实体
│   │   ├── exception/          # 异常处理（全局异常处理器 + 自定义异常）
│   │   ├── mapper/             # MyBatis Mapper 接口
│   │   ├── security/           # JWT 认证、Token 缓存、权限工具
│   │   └── service/            # 业务逻辑层
│   ├── src/main/resources/
│   │   ├── mapper/             # MyBatis XML 映射文件
│   │   ├── application.yml     # 主配置
│   │   └── application-docker.yml  # Docker 环境配置
│   ├── Dockerfile
│   └── pom.xml
├── frontend-admin/             # 前端 React 项目
│   ├── src/
│   │   ├── api/                # Axios API 封装
│   │   ├── layouts/            # 布局组件（侧边栏 + 顶栏）
│   │   ├── pages/              # 页面组件
│   │   ├── store/              # Redux 状态管理
│   │   └── styles/             # 全局样式
│   ├── Dockerfile
│   └── package.json
├── database/
│   └── schema.sql              # 数据库初始化脚本
├── docs/
│   └── project_design.md       # 项目设计文档（ER 图、接口清单、UI 规范）
├── docker-compose.yml
└── README.md
```

## 📋 API 接口概览

所有接口以 `/api` 为前缀，需要认证的接口在请求头携带 `Authorization: Bearer <token>`。

| 模块 | 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|------|
| 认证 | POST | /api/auth/register | 用户注册 | 否 |
| 认证 | POST | /api/auth/login | 用户登录 | 否 |
| 认证 | POST | /api/auth/logout | 用户登出 | 是 |
| 认证 | GET | /api/auth/info | 获取当前用户信息 | 是 |
| 用户 | GET | /api/users | 分页查询用户 | 是 |
| 用户 | POST | /api/users | 新增用户 | 是 |
| 用户 | PUT | /api/users/{id} | 编辑用户 | 是 |
| 用户 | DELETE | /api/users/{id} | 删除用户 | 是 |
| 用户 | PUT | /api/users/{id}/status | 更新状态 | 是 |
| 用户 | PUT | /api/users/{id}/roles | 分配角色 | 是 |
| 角色 | GET | /api/roles | 分页查询角色 | 是 |
| 角色 | GET | /api/roles/all | 获取所有角色 | 是 |
| 角色 | POST | /api/roles | 新增角色 | 是 |
| 角色 | PUT | /api/roles/{id} | 编辑角色 | 是 |
| 角色 | DELETE | /api/roles/{id} | 删除角色 | 是 |
| 角色 | PUT | /api/roles/{id}/permissions | 分配权限 | 是 |
| 权限 | GET | /api/permissions/tree | 获取权限树 | 是 |
| 权限 | POST | /api/permissions | 新增权限 | 是 |
| 权限 | PUT | /api/permissions/{id} | 编辑权限 | 是 |
| 权限 | DELETE | /api/permissions/{id} | 删除权限 | 是 |
| 公告 | GET | /api/announcements | 分页查询公告 | 是 |
| 公告 | POST | /api/announcements | 新增公告 | 是 |
| 公告 | PUT | /api/announcements/{id} | 编辑公告 | 是 |
| 公告 | DELETE | /api/announcements/{id} | 删除公告 | 是 |
| 公告 | PUT | /api/announcements/{id}/publish | 发布公告 | 是 |
| 公告 | PUT | /api/announcements/{id}/top | 置顶公告 | 是 |
| 仪表盘 | GET | /api/dashboard/stats | 统计数据 | 是 |
| 仪表盘 | GET | /api/dashboard/trends | 趋势数据 | 是 |
| 仪表盘 | GET | /api/dashboard/announcements | 最新公告 | 是 |
| 日志 | GET | /api/logs/operation | 操作日志 | 是 |

## 📄 License

MIT
