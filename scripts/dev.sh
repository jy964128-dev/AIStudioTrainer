#!/bin/bash

# 开发环境启动脚本
# 同时启动前端和后端开发服务器

echo "🚀 启动 AI Studio Trainer 开发环境..."

# 检查 Node.js
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 未找到 Node.js，请先安装 Node.js 18+"
    exit 1
fi

# 检查环境变量文件
if [ ! -f "frontend/.env.local" ]; then
    echo "⚠️  警告: frontend/.env.local 不存在"
    echo "📝 正在从 .env.example 创建..."
    cp frontend/.env.example frontend/.env.local
    echo "✅ 请编辑 frontend/.env.local 并添加您的 GEMINI_API_KEY"
fi

if [ ! -f "backend/.env" ]; then
    echo "⚠️  警告: backend/.env 不存在"
    echo "📝 正在从 .env.example 创建..."
    cp backend/.env.example backend/.env
    echo "✅ 请编辑 backend/.env 并添加您的 GEMINI_API_KEY"
fi

# 检查依赖
echo "📦 检查依赖..."

if [ ! -d "frontend/node_modules" ]; then
    echo "📥 安装前端依赖..."
    cd frontend && npm install && cd ..
fi

if [ ! -d "backend/node_modules" ]; then
    echo "📥 安装后端依赖..."
    cd backend && npm install && cd ..
fi

# 启动服务
echo "🎯 启动服务..."
echo ""

# 使用 concurrently 同时启动前后端（如果安装了）
if command -v concurrently &> /dev/null || npm list -g concurrently &> /dev/null 2>&1; then
    echo "使用 concurrently 启动..."
    npx concurrently \
        --names "前端,后端" \
        --prefix-colors "cyan,magenta" \
        "cd frontend && npm run dev" \
        "cd backend && npm run dev"
else
    echo "💡 提示: 安装 concurrently 可以同时启动前后端: npm install -g concurrently"
    echo ""
    echo "启动前端 (端口 3000)..."
    cd frontend && npm run dev &
    FRONTEND_PID=$!
    
    echo "启动后端 (端口 3001)..."
    cd backend && npm run dev &
    BACKEND_PID=$!
    
    echo ""
    echo "✅ 服务已启动!"
    echo "   前端: http://localhost:3000"
    echo "   后端: http://localhost:3001"
    echo ""
    echo "按 Ctrl+C 停止所有服务"
    
    # 等待用户中断
    trap "kill $FRONTEND_PID $BACKEND_PID 2>/dev/null" EXIT
    wait
fi


