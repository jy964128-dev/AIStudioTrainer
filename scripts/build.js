#!/usr/bin/env node

/**
 * 构建脚本
 * 构建前端和后端用于生产环境
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔨 开始构建 AI Studio Trainer...\n');

// 检查环境变量
const frontendEnvPath = path.join(__dirname, '../frontend/.env.local');
if (!fs.existsSync(frontendEnvPath)) {
  console.log('⚠️  警告: frontend/.env.local 不存在，使用 .env.example');
  const examplePath = path.join(__dirname, '../frontend/.env.example');
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, frontendEnvPath);
  }
}

// 构建前端
console.log('📦 构建前端...');
const frontendBuild = spawn('npm', ['run', 'build'], {
  cwd: path.join(__dirname, '../frontend'),
  stdio: 'inherit',
  shell: true,
});

frontendBuild.on('exit', (code) => {
  if (code !== 0) {
    console.error('❌ 前端构建失败');
    process.exit(1);
  }

  // 构建后端
  console.log('\n📦 构建后端...');
  const backendBuild = spawn('npm', ['run', 'build'], {
    cwd: path.join(__dirname, '../backend'),
    stdio: 'inherit',
    shell: true,
  });

  backendBuild.on('exit', (code) => {
    if (code !== 0) {
      console.error('❌ 后端构建失败');
      process.exit(1);
    }

    console.log('\n✅ 构建完成!');
    console.log('\n构建产物:');
    console.log('  前端: frontend/dist/');
    console.log('  后端: backend/dist/');
    console.log('\n启动生产服务器:');
    console.log('  后端: cd backend && npm start');
    console.log('  前端: 部署 frontend/dist/ 到静态服务器');
  });
});


