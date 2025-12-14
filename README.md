# AI Studio Trainer

一个交互式的 Google AI Studio 和 Gemini API 学习平台，帮助开发者快速掌握 Gemini API 的使用。

## ✨ 特性

- 🎯 **交互式学习**: 通过实际操作学习 Gemini API
- 🧪 **提示词实验台**: 测试不同的提示词和参数配置
- 🤖 **AI 训练师**: 与专门的 AI 助手对话，获取帮助和建议
- 📊 **模型对比**: 了解不同 Gemini 模型的特点和适用场景
- 💻 **代码生成**: 自动生成生产级代码
- 🎨 **现代 UI**: 美观的深色主题界面
- 📱 **响应式设计**: 支持桌面和移动设备

## 🏗️ 系统架构

本项目采用前后端分离架构：

- **前端**: React + TypeScript + Vite
- **后端**: Express + TypeScript (可选)
- **AI SDK**: @google/genai

详细架构文档请查看 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## 🚀 快速开始

> 📖 **详细指南**: 查看 [QUICKSTART.md](QUICKSTART.md) 获取完整的快速开始指南

### 前置要求

- Node.js 18+ ([下载](https://nodejs.org/))
- npm 或 yarn
- Gemini API 密钥 ([获取方式](https://ai.google.dev/))

### 一键启动（推荐）

**Windows:**
```powershell
# 1. 运行设置脚本（首次使用）
.\scripts\setup.ps1

# 2. 编辑环境变量文件，添加 API 密钥
# frontend\.env.local
# backend\.env (可选)

# 3. 启动开发服务器
npm run dev
```

**Linux/Mac:**
```bash
# 1. 安装依赖
npm run install:all

# 2. 配置环境变量
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env  # 可选

# 3. 编辑环境变量文件，添加 API 密钥

# 4. 启动开发服务器
npm run dev
```

### 手动安装

1. **安装依赖**
   ```bash
   # 安装所有依赖
   npm run install:all
   
   # 或分别安装
   cd frontend && npm install
   cd ../backend && npm install
   ```

2. **配置环境变量**
   
   前端：复制 `frontend/.env.example` 到 `frontend/.env.local`
   ```bash
   cp frontend/.env.example frontend/.env.local
   ```
   
   编辑 `frontend/.env.local`，添加 API 密钥：
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```
   
   后端（可选）：复制 `backend/.env.example` 到 `backend/.env`
   ```bash
   cp backend/.env.example backend/.env
   ```

3. **启动开发服务器**
   ```bash
   # 同时启动前后端
   npm run dev
   
   # 或分别启动
   npm run dev:frontend  # 前端: http://localhost:3000
   npm run dev:backend   # 后端: http://localhost:3001
   ```

## 📁 项目结构

```
AIStudioTrainer/
├── frontend/           # 前端应用
│   ├── components/     # React 组件
│   ├── contexts/      # 状态管理
│   ├── services/       # API 服务
│   ├── utils/          # 工具函数
│   └── ...
├── backend/            # 后端服务（可选）
│   ├── src/
│   │   ├── routes/     # API 路由
│   │   ├── middleware/ # 中间件
│   │   └── utils/      # 工具函数
│   └── ...
└── docs/               # 文档
    └── ARCHITECTURE.md # 架构文档
```

## 🎯 主要功能

### 1. 模型概览
- 查看所有可用的 Gemini 模型
- 了解每个模型的特点和能力
- 查看技术参数和推荐使用场景

### 2. 提示词实验台
- 选择不同的模型（Flash、Pro、Image、Video 等）
- 配置系统指令和温度参数
- 实时预览响应
- 查看生成的代码示例
- 保存自定义系统指令模板

### 3. AI 训练师
- 与专门的 AI 助手对话
- 获取关于 Gemini API 的帮助
- 学习最佳实践和技巧

## 🔧 技术栈

### 前端
- React 19.2.1
- TypeScript 5.8.2
- Vite 6.2.0
- Tailwind CSS
- Lucide React (图标)
- Recharts (图表)
- React Markdown

### 后端
- Express 4.18.2
- TypeScript 5.3.3
- Helmet (安全)
- express-rate-limit (速率限制)

## 📝 开发指南

### 添加新组件

1. 在 `frontend/components/` 创建组件文件
2. 使用 TypeScript 和 React Hooks
3. 遵循现有的代码风格

### 添加新 API 端点

1. 在 `backend/src/routes/` 创建路由文件
2. 在 `backend/src/routes/index.ts` 注册路由
3. 添加必要的验证和错误处理

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 ESLint 规则
- 组件使用函数式组件和 Hooks
- 使用有意义的变量和函数名

## 🛠️ 构建和部署

### 构建前端

```bash
cd frontend
npm run build
```

构建产物在 `frontend/dist/` 目录

### 构建后端

```bash
cd backend
npm run build
```

构建产物在 `backend/dist/` 目录

### 部署

前端可以部署到任何静态托管服务（Vercel、Netlify、GitHub Pages 等）

后端需要 Node.js 运行环境，可以使用 PM2 等进程管理器

## 🔒 安全注意事项

1. **API 密钥**: 永远不要将 API 密钥提交到代码库
2. **环境变量**: 使用 `.env.local` 或 `.env` 文件管理敏感信息
3. **速率限制**: 后端实现了 API 速率限制，防止滥用
4. **输入验证**: 所有用户输入都经过验证

## 📚 相关资源

- [Google AI Studio](https://ai.google.dev/)
- [Gemini API 文档](https://ai.google.dev/gemini-api/docs)
- [React 文档](https://react.dev/)
- [TypeScript 文档](https://www.typescriptlang.org/)

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 🙏 致谢

- Google AI Studio 团队
- React 和 TypeScript 社区
- 所有开源贡献者

