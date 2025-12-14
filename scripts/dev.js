#!/usr/bin/env node

/**
 * 开发环境启动脚本
 * 同时启动前端和后端开发服务器
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 启动 AI Studio Trainer 开发环境...\n');

// 检查环境变量文件
const frontendEnvPath = path.join(__dirname, '../frontend/.env.local');
const backendEnvPath = path.join(__dirname, '../backend/.env');

if (!fs.existsSync(frontendEnvPath)) {
  console.log('⚠️  警告: frontend/.env.local 不存在');
  const examplePath = path.join(__dirname, '../frontend/.env.example');
  if (fs.existsSync(examplePath)) {
    console.log('📝 正在从 .env.example 创建...');
    fs.copyFileSync(examplePath, frontendEnvPath);
    console.log('✅ 请编辑 frontend/.env.local 并添加您的 GEMINI_API_KEY\n');
  }
}

if (!fs.existsSync(backendEnvPath)) {
  console.log('⚠️  警告: backend/.env 不存在');
  const examplePath = path.join(__dirname, '../backend/.env.example');
  if (fs.existsSync(examplePath)) {
    console.log('📝 正在从 .env.example 创建...');
    fs.copyFileSync(examplePath, backendEnvPath);
    console.log('✅ 请编辑 backend/.env 并添加您的 GEMINI_API_KEY\n');
  }
}

// 启动服务
console.log('🎯 启动服务...\n');

const frontend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, '../frontend'),
  stdio: 'inherit',
  shell: true,
});

const backend = spawn('npm', ['run', 'dev'], {
  cwd: path.join(__dirname, '../backend'),
  stdio: 'inherit',
  shell: true,
});

// 处理退出
process.on('SIGINT', () => {
  console.log('\n\n🛑 正在停止服务...');
  frontend.kill();
  backend.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  frontend.kill();
  backend.kill();
  process.exit(0);
});

frontend.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error('前端服务异常退出');
  }
});

backend.on('exit', (code) => {
  if (code !== 0 && code !== null) {
    console.error('后端服务异常退出');
  }
});


