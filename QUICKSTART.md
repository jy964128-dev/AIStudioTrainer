# 快速开始指南

## 🚀 5 分钟快速启动

### 前置要求

- Node.js 18+ ([下载](https://nodejs.org/))
- npm 或 yarn
- Gemini API 密钥 ([获取](https://ai.google.dev/))

### 步骤 1: 克隆或下载项目

```bash
# 如果使用 Git
git clone <repository-url>
cd AIStudioTrainer

# 或直接下载并解压项目
```

### 步骤 2: 安装依赖

**方式一：使用根目录脚本（推荐）**

```bash
# 安装所有依赖（前端 + 后端）
npm run install:all
```

**方式二：分别安装**

```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

### 步骤 3: 配置环境变量

#### 前端配置

```bash
# 复制环境变量示例文件
cd frontend
cp .env.example .env.local
```

编辑 `frontend/.env.local`，添加您的 API 密钥：

```env
GEMINI_API_KEY=your_actual_api_key_here
```

#### 后端配置（可选，如果使用后端 API）

```bash
# 复制环境变量示例文件
cd backend
cp .env.example .env
```

编辑 `backend/.env`，添加您的 API 密钥：

```env
GEMINI_API_KEY=your_actual_api_key_here
PORT=3001
CORS_ORIGIN=http://localhost:3000
```

### 步骤 4: 启动开发服务器

**方式一：使用启动脚本（推荐）**

```bash
# Windows
scripts\dev.bat

# Linux/Mac
chmod +x scripts/dev.sh
./scripts/dev.sh

# 或使用 Node.js 脚本（跨平台）
npm run dev
```

**方式二：分别启动**

```bash
# 终端 1: 启动前端
cd frontend
npm run dev
# 访问 http://localhost:3000

# 终端 2: 启动后端（可选）
cd backend
npm run dev
# 后端运行在 http://localhost:3001
```

### 步骤 5: 访问应用

打开浏览器访问：
- **前端**: http://localhost:3000
- **后端 API**: http://localhost:3001/health (健康检查)

## 📝 常见问题

### 1. 端口被占用

如果 3000 或 3001 端口被占用：

**前端**: 编辑 `frontend/vite.config.ts`，修改 `server.port`

**后端**: 编辑 `backend/.env`，修改 `PORT`

### 2. API 密钥错误

确保：
- `.env.local` (前端) 或 `.env` (后端) 文件存在
- `GEMINI_API_KEY` 已正确设置
- API 密钥有效（从 https://ai.google.dev/ 获取）

### 3. 依赖安装失败

```bash
# 清除缓存并重新安装
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### 4. 构建错误

确保：
- Node.js 版本 >= 18
- 所有依赖已正确安装
- 环境变量已配置

## 🎯 下一步

- 📖 阅读 [开发指南](docs/DEVELOPMENT.md)
- 🔧 查看 [架构文档](docs/ARCHITECTURE.md)
- 💡 学习 [代码示例](docs/EXAMPLES.md)
- 🪝 了解 [自定义 Hooks](docs/HOOKS.md)

## 🛠️ 开发命令

```bash
# 开发
npm run dev              # 同时启动前后端
npm run dev:frontend     # 仅启动前端
npm run dev:backend      # 仅启动后端

# 构建
npm run build            # 构建前后端
npm run build:frontend   # 仅构建前端
npm run build:backend   # 仅构建后端

# 生产环境
npm run start:backend    # 启动后端生产服务器
npm run preview:frontend # 预览前端构建结果
```

## 📦 项目结构

```
AIStudioTrainer/
├── frontend/          # 前端应用
│   ├── .env.local    # 前端环境变量（需创建）
│   └── ...
├── backend/           # 后端服务
│   ├── .env          # 后端环境变量（需创建）
│   └── ...
├── scripts/           # 启动和构建脚本
└── docs/              # 文档
```

## 🚢 部署

### 前端部署

构建前端：

```bash
cd frontend
npm run build
```

将 `frontend/dist/` 目录部署到：
- Vercel
- Netlify
- GitHub Pages
- 任何静态文件服务器

### 后端部署

构建后端：

```bash
cd backend
npm run build
```

启动生产服务器：

```bash
npm start
```

或使用 PM2：

```bash
npm install -g pm2
pm2 start dist/index.js --name ai-trainer
```

## 💡 提示

1. **开发模式**: 前端直接调用 Gemini API，无需后端
2. **生产模式**: 建议使用后端 API 保护 API 密钥
3. **热重载**: 开发模式下修改代码会自动刷新
4. **TypeScript**: 项目使用 TypeScript，IDE 会提供类型提示

## 🆘 需要帮助？

- 查看 [开发指南](docs/DEVELOPMENT.md) 中的常见问题
- 检查 [架构文档](docs/ARCHITECTURE.md) 了解系统设计
- 查看代码示例了解具体实现

---

**祝您使用愉快！** 🎉


