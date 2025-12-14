# PowerShell 环境检查脚本

Write-Host "🔍 检查环境配置..." -ForegroundColor Cyan

# 检查前端环境变量
$frontendEnv = "frontend\.env.local"
$frontendExample = "frontend\.env.example"

if (-not (Test-Path $frontendEnv)) {
    Write-Host "⚠️  警告: frontend\.env.local 不存在" -ForegroundColor Yellow
    if (Test-Path $frontendExample) {
        Write-Host "📝 正在从 .env.example 创建..." -ForegroundColor Blue
        Copy-Item $frontendExample $frontendEnv
        Write-Host "✅ 已创建 frontend\.env.local" -ForegroundColor Green
        Write-Host "   请编辑此文件并添加您的 GEMINI_API_KEY" -ForegroundColor Yellow
    } else {
        Write-Host "❌ 未找到 frontend\.env.example" -ForegroundColor Red
    }
} else {
    Write-Host "✅ frontend\.env.local 已存在" -ForegroundColor Green
}

# 检查后端环境变量
$backendEnv = "backend\.env"
$backendExample = "backend\.env.example"

if (-not (Test-Path $backendEnv)) {
    Write-Host "⚠️  警告: backend\.env 不存在" -ForegroundColor Yellow
    if (Test-Path $backendExample) {
        Write-Host "📝 正在从 .env.example 创建..." -ForegroundColor Blue
        Copy-Item $backendExample $backendEnv
        Write-Host "✅ 已创建 backend\.env" -ForegroundColor Green
        Write-Host "   请编辑此文件并添加您的 GEMINI_API_KEY" -ForegroundColor Yellow
    } else {
        Write-Host "❌ 未找到 backend\.env.example" -ForegroundColor Red
    }
} else {
    Write-Host "✅ backend\.env 已存在" -ForegroundColor Green
}

Write-Host ""
Write-Host "📋 检查完成!" -ForegroundColor Cyan


