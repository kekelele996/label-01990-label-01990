# 构建阶段
FROM node:18-alpine AS builder
WORKDIR /app

# 设置 npm 镜像加速
RUN npm config set registry https://registry.npmmirror.com

# 先复制 package 文件并安装依赖（利用 Docker 缓存）
COPY package*.json ./
RUN npm install

# 再复制源码并构建
COPY . .
RUN npm run build

# 运行阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
