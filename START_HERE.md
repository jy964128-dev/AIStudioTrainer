# 🚀 开始使用 AI Studio Trainer

欢迎！这是您的快速启动指南。

## ⚡ 快速启动（3 步）

### 步骤 1: 安装依赖

```bash
# Windows (PowerShell)
.\scripts\setup.ps1

# Linux/Mac 或使用 npm
npm run install:all
```

### 步骤 2: 配置 API 密钥

1. 获取 Gemini API 密钥: https://ai.google.dev/
2. 编辑 `frontend/.env.local`，添加您的密钥：
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

### 步骤 3: 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 🎉

---

## 📚 详细文档

- **[快速开始指南](QUICKSTART.md)** - 完整的安装和配置说明
- **[开发指南](docs/DEVELOPMENT.md)** - 开发工作流和最佳实践
- **[部署指南](docs/DEPLOYMENT.md)** - 生产环境部署
- **[架构文档](docs/ARCHITECTURE.md)** - 系统架构说明

## 🛠️ 常用命令

```bash
# 开发
npm run dev              # 同时启动前后端
npm run dev:frontend     # 仅启动前端
npm run dev:backend      # 仅启动后端

# 构建
npm run build            # 构建前后端
npm run build:frontend   # 仅构建前端
npm run build:backend   # 仅构建后端

# 验证
npm run verify           # 验证项目设置

# 设置
npm run setup            # 自动设置项目
```

## ❓ 遇到问题？

1. **查看 [QUICKSTART.md](QUICKSTART.md)** 中的常见问题
2. **运行验证**: `npm run verify`
3. **检查环境变量**: 确保 `.env.local` 文件存在且配置正确

## 🎯 下一步

- 探索 [代码示例](docs/EXAMPLES.md)
- 学习 [自定义 Hooks](docs/HOOKS.md)
- 阅读 [开发指南](docs/DEVELOPMENT.md)

---

**祝您使用愉快！** 🎉


