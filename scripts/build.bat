@echo off
REM Windows 构建脚本

echo 🔨 开始构建 AI Studio Trainer...

REM 检查环境变量
if not exist "frontend\.env.local" (
    echo ⚠️  警告: frontend\.env.local 不存在，使用 .env.example
    if exist "frontend\.env.example" (
        copy "frontend\.env.example" "frontend\.env.local" >nul
    )
)

REM 构建前端
echo 📦 构建前端...
cd frontend
call npm run build
if %errorlevel% neq 0 (
    echo ❌ 前端构建失败
    exit /b 1
)
cd ..

REM 构建后端
echo 📦 构建后端...
cd backend
call npm run build
if %errorlevel% neq 0 (
    echo ❌ 后端构建失败
    exit /b 1
)
cd ..

echo ✅ 构建完成!
echo.
echo 构建产物:
echo   前端: frontend\dist\
echo   后端: backend\dist\
echo.
echo 启动生产服务器:
echo   后端: cd backend ^&^& npm start
echo   前端: 部署 frontend\dist\ 到静态服务器
pause


