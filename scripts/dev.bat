@echo off
REM Windows 开发环境启动脚本

echo 🚀 启动 AI Studio Trainer 开发环境...

REM 检查 Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到 Node.js，请先安装 Node.js 18+
    exit /b 1
)

REM 检查环境变量文件
if not exist "frontend\.env.local" (
    echo ⚠️  警告: frontend\.env.local 不存在
    echo 📝 正在从 .env.example 创建...
    copy "frontend\.env.example" "frontend\.env.local" >nul
    echo ✅ 请编辑 frontend\.env.local 并添加您的 GEMINI_API_KEY
)

if not exist "backend\.env" (
    echo ⚠️  警告: backend\.env 不存在
    echo 📝 正在从 .env.example 创建...
    copy "backend\.env.example" "backend\.env" >nul
    echo ✅ 请编辑 backend\.env 并添加您的 GEMINI_API_KEY
)

REM 检查依赖
echo 📦 检查依赖...

if not exist "frontend\node_modules" (
    echo 📥 安装前端依赖...
    cd frontend
    call npm install
    cd ..
)

if not exist "backend\node_modules" (
    echo 📥 安装后端依赖...
    cd backend
    call npm install
    cd ..
)

REM 启动服务
echo 🎯 启动服务...
echo.

REM 启动前端
echo 启动前端 (端口 3000)...
start "前端开发服务器" cmd /k "cd frontend && npm run dev"

REM 等待一下
timeout /t 2 /nobreak >nul

REM 启动后端
echo 启动后端 (端口 3001)...
start "后端开发服务器" cmd /k "cd backend && npm run dev"

echo.
echo ✅ 服务已启动!
echo    前端: http://localhost:3000
echo    后端: http://localhost:3001
echo.
echo 关闭此窗口将不会停止服务，请手动关闭各个服务窗口
pause


