/**
 * 注册页面组件
 */

import React, { useState } from 'react';
import { AuthService } from '../services/authService';
import { Eye, EyeOff, UserPlus, ArrowLeft, AlertCircle, Check } from 'lucide-react';
import Button from './Button';

interface RegisterProps {
  onRegisterSuccess: () => void;
  onSwitchToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess, onSwitchToLogin }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validatePassword = (pwd: string): { isValid: boolean; message?: string } => {
    if (pwd.length < 6) {
      return { isValid: false, message: '密码至少需要 6 个字符' };
    }
    return { isValid: true };
  };

  const getPasswordStrength = (pwd: string): 'weak' | 'medium' | 'strong' => {
    if (pwd.length < 6) return 'weak';
    if (pwd.length < 10) return 'medium';
    return 'strong';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 验证输入
    if (!username.trim() || username.trim().length < 3) {
      setError('用户名至少需要 3 个字符');
      return;
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      setError(passwordValidation.message || '密码无效');
      return;
    }

    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setIsLoading(true);

    try {
      const result = AuthService.register(username.trim(), password, email.trim() || undefined);

      if (result.success && result.user) {
        onRegisterSuccess();
      } else {
        setError(result.error || '注册失败');
      }
    } catch (err: any) {
      setError(err.message || '注册时发生错误');
    } finally {
      setIsLoading(false);
    }
  };

  const passwordStrength = password ? getPasswordStrength(password) : null;
  const strengthColors = {
    weak: 'bg-red-500',
    medium: 'bg-yellow-500',
    strong: 'bg-green-500',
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
            创建账户
          </h1>
          <p className="text-slate-400">加入 AI Studio Trainer，开始您的学习之旅</p>
        </div>

        {/* 注册表单 */}
        <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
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
                用户名 <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="至少 3 个字符"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all"
                autoFocus
                disabled={isLoading}
                minLength={3}
              />
            </div>

            {/* 邮箱输入（可选） */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                邮箱 <span className="text-slate-500 text-xs">(可选)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all"
                disabled={isLoading}
              />
            </div>

            {/* 密码输入 */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                密码 <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 6 个字符"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 pr-12 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all"
                  disabled={isLoading}
                  minLength={6}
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
              {/* 密码强度指示 */}
              {password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded ${
                          passwordStrength && i <= (passwordStrength === 'weak' ? 1 : passwordStrength === 'medium' ? 2 : 3)
                            ? strengthColors[passwordStrength]
                            : 'bg-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-500">
                    强度: {passwordStrength === 'weak' ? '弱' : passwordStrength === 'medium' ? '中' : '强'}
                  </p>
                </div>
              )}
            </div>

            {/* 确认密码输入 */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                确认密码 <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="再次输入密码"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 pr-12 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none focus:border-blue-500 transition-all"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                  tabIndex={-1}
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {confirmPassword && password === confirmPassword && (
                <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  密码匹配
                </p>
              )}
            </div>

            {/* 注册按钮 */}
            <Button
              type="submit"
              onClick={handleSubmit}
              isLoading={isLoading}
              className="w-full"
              icon={<UserPlus className="w-5 h-5" />}
            >
              注册
            </Button>

            {/* 返回登录链接 */}
            <div className="text-center pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-sm text-slate-400 hover:text-blue-400 transition-colors flex items-center gap-2 mx-auto"
                disabled={isLoading}
              >
                <ArrowLeft className="w-4 h-4" />
                返回登录
              </button>
            </div>
          </form>
        </div>

        {/* 底部提示 */}
        <p className="text-center text-xs text-slate-500 mt-6">
          注册即表示您同意使用本应用
        </p>
      </div>
    </div>
  );
};

export default Register;


