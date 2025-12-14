#!/bin/bash

# 构建脚本
# 构建前端和后端用于生产环境

echo "🔨 开始构建 AI Studio Trainer..."

# 检查环境变量
if [ ! -f "frontend/.env.local" ]; then
    echo "⚠️  警告: frontend/.env.local 不存在，使用 .env.example"
    if [ -f "frontend/.env.example" ]; then
        cp frontend/.env.example frontend/.env.local
    fi
fi

# 构建前端
echo "📦 构建前端..."
cd frontend
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 前端构建失败"
    exit 1
fi
cd ..

# 构建后端
echo "📦 构建后端..."
cd backend
npm run build
if [ $? -ne 0 ]; then
    echo "❌ 后端构建失败"
    exit 1
fi
cd ..

echo "✅ 构建完成!"
echo ""
echo "构建产物:"
echo "  前端: frontend/dist/"
echo "  后端: backend/dist/"
echo ""
echo "启动生产服务器:"
echo "  后端: cd backend && npm start"
echo "  前端: 部署 frontend/dist/ 到静态服务器"


