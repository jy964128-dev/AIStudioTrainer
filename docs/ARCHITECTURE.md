# AI Studio Trainer 系统架构文档

## 概述

AI Studio Trainer 是一个基于 React + TypeScript 的前端应用，用于学习和实验 Google Gemini API。系统采用前后端分离架构，提供完整的错误处理、状态管理和 API 封装。

## 系统架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        前端层 (Frontend)                      │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Components │  │   Contexts   │  │   Services   │      │
│  │              │  │              │  │              │      │
│  │ - App        │  │ - AppContext │  │ - geminiService│    │
│  │ - Playground │  │              │  │ - apiClient  │      │
│  │ - AskTrainer │  └──────────────┘  └──────────────┘      │
│  │ - ModelCard  │                                            │
│  │ - ...        │  ┌──────────────┐  ┌──────────────┐      │
│  └──────────────┘  │    Utils     │  │    Types     │      │
│                    │              │  │              │      │
│                    │ - errorHandler│  │ - View      │      │
│                    │ - storage    │  │ - ModelConfig│      │
│                    │ - validation │  │ - ChatMessage│      │
│                    │ - constants  │  │ - ...        │      │
│                    └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP/HTTPS
                            │
┌─────────────────────────────────────────────────────────────┐
│                        后端层 (Backend)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │    Routes    │  │  Middleware  │  │    Utils     │      │
│  │              │  │              │  │              │      │
│  │ - /api/gemini│  │ - errorHandler│  │ - logger    │      │
│  │ - /health    │  │ - rateLimiter│  │              │      │
│  │              │  │ - validate   │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ SDK
                            │
┌─────────────────────────────────────────────────────────────┐
│                    Google Gemini API                        │
└─────────────────────────────────────────────────────────────┘
```

## 目录结构

### 前端 (frontend/)

```
frontend/
├── components/          # React 组件
│   ├── App.tsx         # 主应用组件
│   ├── Playground.tsx  # 提示词实验台
│   ├── AskTrainer.tsx  # AI 训练师聊天
│   ├── ModelCard.tsx   # 模型卡片
│   ├── ErrorBoundary.tsx # 错误边界
│   └── ...
├── contexts/           # React Context
│   └── AppContext.tsx  # 全局状态管理
├── services/           # 服务层
│   ├── geminiService.ts # Gemini API 服务
│   └── apiClient.ts    # API 客户端封装
├── utils/              # 工具函数
│   ├── errorHandler.ts # 错误处理
│   ├── storage.ts      # 本地存储
│   ├── validation.ts  # 验证工具
│   └── constants.ts    # 常量定义
├── types.ts            # TypeScript 类型定义
├── constants.ts        # 业务常量
├── index.tsx           # 入口文件
├── index.html          # HTML 模板
├── vite.config.ts      # Vite 配置
└── package.json        # 依赖配置
```

### 后端 (backend/)

```
backend/
├── src/
│   ├── index.ts        # 服务器入口
│   ├── routes/         # 路由定义
│   │   ├── index.ts    # 路由聚合
│   │   └── gemini.ts   # Gemini API 路由
│   ├── middleware/     # 中间件
│   │   ├── errorHandler.ts # 错误处理
│   │   ├── rateLimiter.ts  # 速率限制
│   │   └── validateRequest.ts # 请求验证
│   └── utils/          # 工具函数
│       └── logger.ts   # 日志工具
├── package.json        # 依赖配置
└── tsconfig.json       # TypeScript 配置
```

## 核心模块说明

### 1. 前端架构

#### 1.1 组件层 (Components)

- **App.tsx**: 主应用组件，负责路由和导航
- **Playground.tsx**: 提示词实验台，支持多种模型和参数配置
- **AskTrainer.tsx**: AI 训练师聊天界面
- **ErrorBoundary.tsx**: React 错误边界，捕获组件错误

#### 1.2 状态管理 (Contexts)

- **AppContext**: 全局状态管理，包括：
  - 错误状态
  - 用户偏好设置
  - 加载状态

#### 1.3 服务层 (Services)

- **geminiService.ts**: 
  - `generateContent()`: 生成内容（文本/图像/视频）
  - `createTrainerChat()`: 创建聊天会话
  - `sendMessageToTrainer()`: 发送消息

- **apiClient.ts**: 
  - 统一的 API 请求封装
  - 自动重试机制
  - 错误处理
  - 请求超时控制

#### 1.4 工具层 (Utils)

- **errorHandler.ts**: 标准化错误处理
- **storage.ts**: 本地存储封装（localStorage）
- **validation.ts**: 输入验证工具
- **constants.ts**: 应用常量

### 2. 后端架构

#### 2.1 路由层 (Routes)

- **/api/gemini/generate**: 生成内容接口
- **/api/gemini/chat/create**: 创建聊天会话
- **/api/gemini/health**: 健康检查
- **/health**: 服务器健康检查

#### 2.2 中间件 (Middleware)

- **errorHandler**: 统一错误处理
- **rateLimiter**: API 速率限制（防止滥用）
- **validateRequest**: 请求参数验证

#### 2.3 工具层 (Utils)

- **logger**: 日志记录工具

## 数据流

### 生成内容流程

```
用户输入 → Playground 组件
    ↓
验证输入 (validation.ts)
    ↓
调用 geminiService.generateContent()
    ↓
直接调用 Gemini API (前端) 或通过后端 API
    ↓
处理响应（文本/图像/视频）
    ↓
更新 UI 状态
    ↓
显示结果
```

### 错误处理流程

```
错误发生
    ↓
ErrorHandler.handleApiError()
    ↓
创建标准化错误对象
    ↓
记录错误 (开发环境)
    ↓
显示用户友好错误消息
```

## 技术栈

### 前端
- **框架**: React 19.2.1
- **语言**: TypeScript 5.8.2
- **构建工具**: Vite 6.2.0
- **样式**: Tailwind CSS
- **图标**: Lucide React
- **图表**: Recharts
- **Markdown**: React Markdown
- **AI SDK**: @google/genai 1.33.0

### 后端
- **框架**: Express 4.18.2
- **语言**: TypeScript 5.3.3
- **安全**: Helmet
- **CORS**: cors
- **速率限制**: express-rate-limit
- **压缩**: compression
- **AI SDK**: @google/genai 1.33.0

## 环境变量

### 前端 (.env.local)
```env
GEMINI_API_KEY=your_api_key_here
VITE_APP_NAME=AI Studio Trainer
VITE_API_BASE_URL=http://localhost:3001/api
```

### 后端 (.env)
```env
PORT=3001
NODE_ENV=development
GEMINI_API_KEY=your_api_key_here
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 安全考虑

1. **API 密钥**: 通过环境变量管理，不提交到代码库
2. **速率限制**: 后端实现 API 速率限制
3. **CORS**: 配置允许的源
4. **Helmet**: 设置安全 HTTP 头
5. **输入验证**: 所有用户输入都经过验证

## 扩展性

### 添加新功能
1. 在 `components/` 创建新组件
2. 在 `services/` 添加服务函数
3. 在 `types.ts` 定义类型
4. 更新路由（如需要）

### 添加后端 API
1. 在 `backend/src/routes/` 创建新路由文件
2. 在 `backend/src/routes/index.ts` 注册路由
3. 添加必要的中间件和验证

## 性能优化

1. **代码分割**: Vite 自动代码分割
2. **懒加载**: 组件按需加载
3. **响应压缩**: 后端启用 gzip 压缩
4. **缓存策略**: 合理使用 localStorage

## 部署

### 前端
```bash
npm run build
# 部署 dist/ 目录到静态服务器
```

### 后端
```bash
npm run build
npm start
# 或使用 PM2 等进程管理器
```

## 开发指南

### 本地开发

1. **前端**:
   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   # 编辑 .env.local 添加 API 密钥
   npm run dev
   ```

2. **后端**:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # 编辑 .env 添加配置
   npm run dev
   ```

## 测试策略

- 单元测试: 工具函数和工具类
- 集成测试: API 路由和服务
- E2E 测试: 关键用户流程

## 未来改进

1. 添加用户认证系统
2. 实现聊天会话持久化
3. 添加使用统计和分析
4. 支持多语言
5. 添加更多模型配置选项
6. 实现响应流式传输


