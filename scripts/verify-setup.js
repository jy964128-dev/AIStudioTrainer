#!/usr/bin/env node

/**
 * 验证项目设置脚本
 * 检查环境配置、依赖安装等
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 验证项目设置...\n');

let hasErrors = false;

// 检查 Node.js 版本
console.log('1. 检查 Node.js 版本...');
try {
  const nodeVersion = execSync('node --version', { encoding: 'utf-8' }).trim();
  const majorVersion = parseInt(nodeVersion.replace('v', '').split('.')[0]);
  if (majorVersion >= 18) {
    console.log(`   ✅ Node.js ${nodeVersion}\n`);
  } else {
    console.log(`   ❌ Node.js 版本过低: ${nodeVersion}，需要 18+\n`);
    hasErrors = true;
  }
} catch (error) {
  console.log('   ❌ 未找到 Node.js\n');
  hasErrors = true;
}

// 检查环境变量文件
console.log('2. 检查环境变量文件...');
const frontendEnv = path.join(__dirname, '../frontend/.env.local');
const backendEnv = path.join(__dirname, '../backend/.env');

if (fs.existsSync(frontendEnv)) {
  const content = fs.readFileSync(frontendEnv, 'utf-8');
  if (content.includes('your_gemini_api_key_here') || !content.includes('GEMINI_API_KEY=')) {
    console.log('   ⚠️  frontend/.env.local 存在但未配置 API 密钥\n');
  } else {
    console.log('   ✅ frontend/.env.local 已配置\n');
  }
} else {
  console.log('   ⚠️  frontend/.env.local 不存在\n');
}

if (fs.existsSync(backendEnv)) {
  const content = fs.readFileSync(backendEnv, 'utf-8');
  if (content.includes('your_gemini_api_key_here') || !content.includes('GEMINI_API_KEY=')) {
    console.log('   ⚠️  backend/.env 存在但未配置 API 密钥\n');
  } else {
    console.log('   ✅ backend/.env 已配置\n');
  }
} else {
  console.log('   ℹ️  backend/.env 不存在（可选）\n');
}

// 检查依赖
console.log('3. 检查依赖安装...');
const frontendNodeModules = path.join(__dirname, '../frontend/node_modules');
const backendNodeModules = path.join(__dirname, '../backend/node_modules');

if (fs.existsSync(frontendNodeModules)) {
  console.log('   ✅ 前端依赖已安装\n');
} else {
  console.log('   ❌ 前端依赖未安装，运行: cd frontend && npm install\n');
  hasErrors = true;
}

if (fs.existsSync(backendNodeModules)) {
  console.log('   ✅ 后端依赖已安装\n');
} else {
  console.log('   ⚠️  后端依赖未安装（可选），运行: cd backend && npm install\n');
}

// 检查构建产物
console.log('4. 检查构建配置...');
const frontendViteConfig = path.join(__dirname, '../frontend/vite.config.ts');
const backendTsConfig = path.join(__dirname, '../backend/tsconfig.json');

if (fs.existsSync(frontendViteConfig)) {
  console.log('   ✅ 前端配置文件存在\n');
} else {
  console.log('   ❌ 前端配置文件缺失\n');
  hasErrors = true;
}

if (fs.existsSync(backendTsConfig)) {
  console.log('   ✅ 后端配置文件存在\n');
} else {
  console.log('   ⚠️  后端配置文件缺失（可选）\n');
}

// 总结
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.log('❌ 发现一些问题，请根据上述提示修复');
  console.log('\n快速修复:');
  console.log('  1. 安装依赖: npm run install:all');
  console.log('  2. 配置环境变量: 编辑 frontend/.env.local');
  process.exit(1);
} else {
  console.log('✅ 项目设置验证通过！');
  console.log('\n下一步:');
  console.log('  运行 npm run dev 启动开发服务器');
  process.exit(0);
}


