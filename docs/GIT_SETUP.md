# Git 仓库设置指南

## 步骤 1: 初始化 Git 仓库

如果项目还没有初始化 Git 仓库，需要先初始化：

```bash
# 在项目根目录执行
git init
```

## 步骤 2: 配置 Git 用户信息（如果还没配置）

```bash
# 配置用户名（全局）
git config --global user.name "Your Name"

# 配置邮箱（全局）
git config --global user.email "your.email@example.com"

# 或者只为当前项目配置
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

## 步骤 3: 检查 .gitignore 文件

确保 `.gitignore` 文件已正确配置，排除以下内容：
- `node_modules/`
- `.env` 和 `.env.local`（包含敏感信息）
- `dist/` 和 `build/`
- 日志文件
- IDE 配置文件

## 步骤 4: 添加文件到 Git

```bash
# 查看当前状态
git status

# 添加所有文件（.gitignore 中的文件会被自动排除）
git add .

# 或者选择性添加
git add frontend/
git add backend/
git add docs/
git add *.md
git add .gitignore
```

## 步骤 5: 创建首次提交

```bash
git commit -m "Initial commit: AI Studio Trainer project"
```

## 步骤 6: 创建远程仓库

### 选项 A: GitHub

1. 登录 GitHub
2. 点击右上角的 "+" → "New repository"
3. 填写仓库名称（如：`AIStudioTrainer`）
4. 选择 Public 或 Private
5. **不要**勾选 "Initialize this repository with a README"（因为本地已有代码）
6. 点击 "Create repository"

### 选项 B: GitLab

1. 登录 GitLab
2. 点击 "New project" → "Create blank project"
3. 填写项目信息
4. 点击 "Create project"

### 选项 C: Gitee（码云）

1. 登录 Gitee
2. 点击右上角 "+" → "新建仓库"
3. 填写仓库信息
4. 点击 "创建"

## 步骤 7: 添加远程仓库并推送

```bash
# 添加远程仓库（替换为你的仓库地址）
git remote add origin https://github.com/yourusername/AIStudioTrainer.git

# 或者使用 SSH（如果已配置 SSH 密钥）
git remote add origin git@github.com:yourusername/AIStudioTrainer.git

# 查看远程仓库配置
git remote -v

# 推送代码到远程仓库
git branch -M main  # 将主分支重命名为 main（GitHub 默认）
git push -u origin main

# 或者如果远程仓库使用 master 分支
git push -u origin master
```

## 步骤 8: 后续推送

之后每次修改代码后，使用以下命令推送：

```bash
# 查看修改的文件
git status

# 添加修改的文件
git add .

# 提交修改
git commit -m "描述你的修改内容"

# 推送到远程仓库
git push
```

## 常见问题

### 1. 如果远程仓库已存在文件

如果远程仓库已经初始化了 README 等文件，需要先拉取：

```bash
git pull origin main --allow-unrelated-histories
# 解决可能的冲突后
git push -u origin main
```

### 2. 推送时要求输入用户名密码

- **HTTPS**: 需要输入 GitHub 用户名和 Personal Access Token（不是密码）
- **SSH**: 需要配置 SSH 密钥

### 3. 创建 Personal Access Token（GitHub）

1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. 点击 "Generate new token"
3. 选择权限（至少需要 `repo` 权限）
4. 复制生成的 token（只显示一次）
5. 推送时使用 token 作为密码

## 推荐的提交信息格式

```bash
# 功能添加
git commit -m "feat: 添加登录系统功能"

# 问题修复
git commit -m "fix: 修复咨询训练师错误响应问题"

# 文档更新
git commit -m "docs: 更新 README 文档"

# 代码重构
git commit -m "refactor: 重构历史记录服务"

# 样式调整
git commit -m "style: 调整登录页面样式"
```

## 安全检查清单

推送前确保：
- ✅ `.env` 和 `.env.local` 已在 `.gitignore` 中
- ✅ `node_modules/` 已在 `.gitignore` 中
- ✅ 没有提交 API 密钥等敏感信息
- ✅ 没有提交构建产物（`dist/`, `build/`）
- ✅ 提交信息清晰明了

