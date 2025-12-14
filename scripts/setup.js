#!/usr/bin/env node

/**
 * 项目设置脚本
 * 自动创建环境变量文件并安装依赖
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

console.log('🚀 AI Studio Trainer 项目设置\n');

// 创建环境变量文件
function createEnvFile(source, target, name) {
  if (fs.existsSync(target)) {
    console.log(`✅ ${name} 已存在`);
    return;
  }

  if (fs.existsSync(source)) {
    fs.copyFileSync(source, target);
    console.log(`✅ 已创建 ${name}`);
    console.log(`   请编辑此文件并添加您的 GEMINI_API_KEY`);
  } else {
    console.log(`⚠️  未找到 ${source}`);
  }
}

// 创建前端环境变量
const frontendExample = path.join(__dirname, '../frontend/.env.example');
const frontendEnv = path.join(__dirname, '../frontend/.env.local');
createEnvFile(frontendExample, frontendEnv, 'frontend/.env.local');

// 创建后端环境变量
const backendExample = path.join(__dirname, '../backend/.env.example');
const backendEnv = path.join(__dirname, '../backend/.env');
createEnvFile(backendExample, backendEnv, 'backend/.env');

console.log('');

// 安装依赖
console.log('📦 安装依赖...\n');

// 安装根目录依赖
if (fs.existsSync(path.join(__dirname, '../package.json'))) {
  console.log('安装根目录依赖...');
  const rootInstall = spawn('npm', ['install'], {
    cwd: path.join(__dirname, '..'),
    stdio: 'inherit',
    shell: true,
  });

  rootInstall.on('exit', (code) => {
    if (code === 0) {
      installFrontend();
    }
  });
} else {
  installFrontend();
}

function installFrontend() {
  console.log('\n安装前端依赖...');
  const frontendInstall = spawn('npm', ['install'], {
    cwd: path.join(__dirname, '../frontend'),
    stdio: 'inherit',
    shell: true,
  });

  frontendInstall.on('exit', (code) => {
    if (code === 0) {
      installBackend();
    }
  });
}

function installBackend() {
  console.log('\n安装后端依赖...');
  const backendInstall = spawn('npm', ['install'], {
    cwd: path.join(__dirname, '../backend'),
    stdio: 'inherit',
    shell: true,
  });

  backendInstall.on('exit', (code) => {
    console.log('\n✅ 设置完成!\n');
    console.log('下一步:');
    console.log('1. 编辑 frontend/.env.local 并添加 GEMINI_API_KEY');
    console.log('2. 编辑 backend/.env 并添加 GEMINI_API_KEY (如果使用后端)');
    console.log('3. 运行 npm run dev 启动开发服务器\n');
  });
}


