# PowerShell 项目设置脚本

Write-Host "🚀 AI Studio Trainer 项目设置" -ForegroundColor Cyan
Write-Host ""

# 检查 Node.js
Write-Host "🔍 检查 Node.js..." -ForegroundColor Cyan
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js 版本: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ 未找到 Node.js，请先安装 Node.js 18+" -ForegroundColor Red
    exit 1
}

# 检查环境变量
Write-Host ""
Write-Host "🔍 检查环境变量..." -ForegroundColor Cyan
& "$PSScriptRoot\check-env.ps1"

# 安装根目录依赖
Write-Host ""
Write-Host "📦 安装根目录依赖..." -ForegroundColor Cyan
if (Test-Path "package.json") {
    npm install
} else {
    Write-Host "⚠️  未找到 package.json" -ForegroundColor Yellow
}

# 安装前端依赖
Write-Host ""
Write-Host "📦 安装前端依赖..." -ForegroundColor Cyan
if (Test-Path "frontend\package.json") {
    Set-Location frontend
    if (-not (Test-Path "node_modules")) {
        npm install
    } else {
        Write-Host "✅ 前端依赖已安装" -ForegroundColor Green
    }
    Set-Location ..
} else {
    Write-Host "❌ 未找到 frontend\package.json" -ForegroundColor Red
}

# 安装后端依赖
Write-Host ""
Write-Host "📦 安装后端依赖..." -ForegroundColor Cyan
if (Test-Path "backend\package.json") {
    Set-Location backend
    if (-not (Test-Path "node_modules")) {
        npm install
    } else {
        Write-Host "✅ 后端依赖已安装" -ForegroundColor Green
    }
    Set-Location ..
} else {
    Write-Host "❌ 未找到 backend\package.json" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ 设置完成!" -ForegroundColor Green
Write-Host ""
Write-Host "下一步:" -ForegroundColor Cyan
Write-Host "1. 编辑 frontend\.env.local 并添加 GEMINI_API_KEY" -ForegroundColor Yellow
Write-Host "2. 编辑 backend\.env 并添加 GEMINI_API_KEY (如果使用后端)" -ForegroundColor Yellow
Write-Host "3. 运行 npm run dev 启动开发服务器" -ForegroundColor Yellow


