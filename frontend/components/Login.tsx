/**
 * 登录页面组件
 */

import React, { useState, useEffect } from 'react';
import { AuthService } from '../services/authService';
import { Eye, EyeOff, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import Button from './Button';

interface LoginProps {
  onLoginSuccess: () => void;
  onSwitchToRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onSwitchToRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 尝试自动登录（如果之前选择了"记住我"）
  useEffect(() => {
    const user = AuthService.getCurrentUser();
    if (user) {
      onLoginSuccess();
    }
  }, [onLoginSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('请输入用户名和密码');
      return;
    }

    setIsLoading(true);
    
    try {
      const result = AuthService.login(username.trim(), password, rememberMe);
      
      if (result.success && result.user) {
        onLoginSuccess();
      } else {
        setError(result.error || '登录失败');
      }
    } catch (err: any) {
      setError(err.message || '登录时发生错误');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        {/* Logo 和标题 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-2xl bg-slate-900/50 border border-slate-800/50 flex items-center justify-center">
              <img 
                src="/logo.png" 
                alt="AI Studio Trainer Logo" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.className = "w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-lg text-white font-bold";
                    parent.innerText = 'AI';
                  }
                }}
              />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-2">
            AI Studio Trainer
          </h1>
          <p className="text-slate-400">欢迎回来，请登录您的账户</p>
        </div>

        {/* 登录表单 */}
        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 错误提示 */}
            {error && (
              <div className="p-3 bg-red-900/20 border border-red-700/50 rounded-lg flex items-center gap-2 text-red-300 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 用户名输入 */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                用户名或邮箱
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="请输入用户名"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all"
                autoFocus
                disabled={isLoading}
              />
            </div>

            {/* 密码输入 */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                密码
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 pr-12 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* 记住我 */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-blue-600 focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                />
                <span>记住我</span>
              </label>
            </div>

            {/* 登录按钮 */}
            <Button
              type="submit"
              onClick={handleSubmit}
              isLoading={isLoading}
              className="w-full"
              icon={<LogIn className="w-5 h-5" />}
            >
              登录
            </Button>

            {/* 注册链接 */}
            <div className="text-center pt-4 border-t border-slate-800">
              <p className="text-sm text-slate-400">
                还没有账户？{' '}
                <button
                  type="button"
                  onClick={onSwitchToRegister}
                  className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
                  disabled={isLoading}
                >
                  立即注册
                </button>
              </p>
            </div>
          </form>
        </div>

        {/* 底部提示 */}
        <p className="text-center text-xs text-slate-500 mt-6">
          登录即表示您同意使用本应用
        </p>
      </div>
    </div>
  );
};

export default Login;


