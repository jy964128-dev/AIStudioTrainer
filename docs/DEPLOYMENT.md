# 部署指南

本文档介绍如何将 AI Studio Trainer 部署到生产环境。

## 目录

- [部署选项](#部署选项)
- [前端部署](#前端部署)
- [后端部署](#后端部署)
- [完整部署](#完整部署)
- [环境配置](#环境配置)
- [监控和维护](#监控和维护)

## 部署选项

### 方案 1: 仅前端（推荐用于演示）

- **优点**: 简单、快速、成本低
- **缺点**: API 密钥暴露在前端代码中
- **适用**: 个人项目、演示、学习

### 方案 2: 前后端分离（推荐用于生产）

- **优点**: API 密钥安全、可扩展、支持速率限制
- **缺点**: 需要维护两个服务
- **适用**: 生产环境、企业应用

## 前端部署

### 构建前端

```bash
cd frontend
npm run build
```

构建产物在 `frontend/dist/` 目录。

### 部署到 Vercel

1. **安装 Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **部署**
   ```bash
   cd frontend
   vercel
   ```

3. **配置环境变量**
   - 在 Vercel 项目设置中添加 `GEMINI_API_KEY`

### 部署到 Netlify

1. **安装 Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **部署**
   ```bash
   cd frontend
   netlify deploy --prod
   ```

3. **配置环境变量**
   - 在 Netlify 项目设置中添加 `GEMINI_API_KEY`

### 部署到 GitHub Pages

1. **安装 gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **更新 package.json**
   ```json
   {
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d dist"
     }
   }
   ```

3. **部署**
   ```bash
   npm run deploy
   ```

### 部署到静态服务器

1. **构建项目**
   ```bash
   cd frontend
   npm run build
   ```

2. **上传文件**
   - 将 `frontend/dist/` 目录内容上传到服务器
   - 配置 Web 服务器（Nginx、Apache 等）

3. **Nginx 配置示例**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       root /path/to/dist;
       index index.html;

       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

## 后端部署

### 构建后端

```bash
cd backend
npm run build
```

构建产物在 `backend/dist/` 目录。

### 使用 PM2 部署

1. **安装 PM2**
   ```bash
   npm install -g pm2
   ```

2. **启动应用**
   ```bash
   cd backend
   pm2 start dist/index.js --name ai-trainer
   ```

3. **配置 PM2**
   ```bash
   # 保存当前进程列表
   pm2 save
   
   # 设置开机自启
   pm2 startup
   ```

4. **PM2 常用命令**
   ```bash
   pm2 list          # 查看进程列表
   pm2 logs          # 查看日志
   pm2 restart all   # 重启所有进程
   pm2 stop all      # 停止所有进程
   pm2 delete all    # 删除所有进程
   ```

### 使用 Docker 部署

1. **创建 Dockerfile**
   ```dockerfile
   # backend/Dockerfile
   FROM node:18-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm ci --only=production
   
   COPY . .
   RUN npm run build
   
   EXPOSE 3001
   
   CMD ["node", "dist/index.js"]
   ```

2. **构建镜像**
   ```bash
   cd backend
   docker build -t ai-trainer-backend .
   ```

3. **运行容器**
   ```bash
   docker run -d \
     --name ai-trainer \
     -p 3001:3001 \
     -e GEMINI_API_KEY=your_key \
     -e NODE_ENV=production \
     ai-trainer-backend
   ```

4. **使用 Docker Compose**
   ```yaml
   # docker-compose.yml
   version: '3.8'
   services:
     backend:
       build: ./backend
       ports:
         - "3001:3001"
       environment:
         - GEMINI_API_KEY=${GEMINI_API_KEY}
         - NODE_ENV=production
         - CORS_ORIGIN=${CORS_ORIGIN}
       restart: unless-stopped
   ```
   
   ```bash
   docker-compose up -d
   ```

### 部署到云平台

#### Heroku

1. **安装 Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **创建应用**
   ```bash
   cd backend
   heroku create your-app-name
   ```

3. **配置环境变量**
   ```bash
   heroku config:set GEMINI_API_KEY=your_key
   heroku config:set NODE_ENV=production
   ```

4. **部署**
   ```bash
   git push heroku main
   ```

#### Railway

1. **连接 GitHub 仓库**
2. **配置环境变量**
3. **自动部署**

#### Render

1. **创建 Web Service**
2. **连接 GitHub 仓库**
3. **配置构建命令**: `npm run build`
4. **配置启动命令**: `npm start`
5. **添加环境变量**

## 完整部署

### 前后端分离部署

1. **部署后端**
   - 使用 PM2、Docker 或云平台部署后端
   - 确保后端可访问（如：https://api.yourdomain.com）

2. **配置前端**
   - 更新 `frontend/.env.local` 或构建时的环境变量：
     ```env
     VITE_API_BASE_URL=https://api.yourdomain.com/api
     ```

3. **构建和部署前端**
   ```bash
   cd frontend
   npm run build
   # 部署 dist/ 目录
   ```

4. **配置 CORS**
   - 确保后端 `.env` 中的 `CORS_ORIGIN` 包含前端域名

### Nginx 反向代理配置

```nginx
# 前端
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }
}

# 后端 API
server {
    listen 80;
    server_name api.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 环境配置

### 生产环境变量

**前端 (.env.production)**
```env
GEMINI_API_KEY=your_production_key
VITE_API_BASE_URL=https://api.yourdomain.com/api
VITE_ENV=production
```

**后端 (.env)**
```env
NODE_ENV=production
PORT=3001
GEMINI_API_KEY=your_production_key
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 安全建议

1. **API 密钥管理**
   - 使用环境变量，不要提交到代码库
   - 使用密钥管理服务（如 AWS Secrets Manager）
   - 定期轮换密钥

2. **HTTPS**
   - 始终使用 HTTPS 部署
   - 配置 SSL 证书（Let's Encrypt 免费）

3. **速率限制**
   - 配置合理的速率限制
   - 监控 API 使用情况

4. **日志**
   - 记录重要操作
   - 不要记录敏感信息
   - 使用日志聚合服务

## 监控和维护

### 健康检查

后端提供健康检查端点：
```
GET /health
```

### 监控指标

- API 响应时间
- 错误率
- 请求量
- 资源使用（CPU、内存）

### 日志管理

- 使用 PM2 日志：`pm2 logs`
- 配置日志轮转
- 使用日志聚合服务（如 Loggly、Papertrail）

### 更新部署

1. **拉取最新代码**
   ```bash
   git pull
   ```

2. **重新构建**
   ```bash
   npm run build
   ```

3. **重启服务**
   ```bash
   pm2 restart ai-trainer
   # 或
   docker-compose restart
   ```

## 故障排查

### 常见问题

1. **API 密钥错误**
   - 检查环境变量是否正确设置
   - 验证 API 密钥是否有效

2. **CORS 错误**
   - 检查后端 CORS_ORIGIN 配置
   - 确保前端域名包含在允许列表中

3. **端口冲突**
   - 检查端口是否被占用
   - 修改配置使用其他端口

4. **构建失败**
   - 检查 Node.js 版本
   - 清除缓存重新安装依赖

## 性能优化

1. **前端优化**
   - 启用 Gzip 压缩
   - 使用 CDN
   - 代码分割和懒加载

2. **后端优化**
   - 启用响应压缩
   - 使用缓存
   - 数据库连接池（如果使用）

## 备份和恢复

1. **配置文件备份**
   - 备份 `.env` 文件
   - 使用版本控制管理配置模板

2. **数据备份**
   - 如果使用数据库，定期备份
   - 备份用户上传的文件（如果有）

---

**部署完成后，访问应用并测试所有功能！** 🚀


