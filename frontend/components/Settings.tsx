/**
 * 设置页面组件
 */

import React, { useState, useEffect } from 'react';
import { ApiKeyManager } from '../utils/apiKeyManager';
import { Storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { AuthService } from '../services/authService';
import { useAppContext } from '../contexts/AppContext';
import Button from './Button';
import { Settings as SettingsIcon, Key, Eye, EyeOff, Check, X, AlertCircle, ExternalLink, Trash2, User } from 'lucide-react';

const Settings: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'success' | 'error' | null>(null);
  const [saveMessage, setSaveMessage] = useState('');
  const [apiKeySource, setApiKeySource] = useState<'localStorage' | 'environment' | 'none'>('none');
  const [maskedKey, setMaskedKey] = useState<string | null>(null);

  useEffect(() => {
    loadApiKeyInfo();
  }, []);

  const loadApiKeyInfo = () => {
    const currentKey = ApiKeyManager.getApiKey();
    const source = ApiKeyManager.getApiKeySource();
    const masked = ApiKeyManager.getMaskedApiKey();

    setApiKeySource(source);
    setMaskedKey(masked);
    
    // 如果是从 localStorage 读取的，显示完整密钥（用于编辑）
    if (source === 'localStorage' && currentKey) {
      setApiKey(currentKey);
    }
  };

  const handleSaveApiKey = () => {
    const validation = ApiKeyManager.validateApiKey(apiKey);
    if (!validation.isValid) {
      setSaveStatus('error');
      setSaveMessage(validation.error || 'API 密钥无效');
      setTimeout(() => {
        setSaveStatus(null);
        setSaveMessage('');
      }, 3000);
      return;
    }

    setIsSaving(true);
    const success = ApiKeyManager.setApiKey(apiKey.trim());
    
    if (success) {
      setSaveStatus('success');
      setSaveMessage('API 密钥已保存');
      loadApiKeyInfo();
      setTimeout(() => {
        setSaveStatus(null);
        setSaveMessage('');
      }, 3000);
    } else {
      setSaveStatus('error');
      setSaveMessage('保存失败，请重试');
      setTimeout(() => {
        setSaveStatus(null);
        setSaveMessage('');
      }, 3000);
    }
    
    setIsSaving(false);
  };

  const handleRemoveApiKey = () => {
    if (confirm('确定要删除已保存的 API 密钥吗？删除后将从环境变量读取（如果存在）。')) {
      ApiKeyManager.removeApiKey();
      setApiKey('');
      loadApiKeyInfo();
      setSaveStatus('success');
      setSaveMessage('已删除保存的 API 密钥');
      setTimeout(() => {
        setSaveStatus(null);
        setSaveMessage('');
      }, 3000);
    }
  };

  const handleTestApiKey = async () => {
    if (!apiKey.trim()) {
      setSaveStatus('error');
      setSaveMessage('请先输入 API 密钥');
      setTimeout(() => setSaveStatus(null), 3000);
      return;
    }

    setIsSaving(true);
    try {
      // 临时设置 API 密钥进行测试
      const originalKey = ApiKeyManager.getApiKey();
      ApiKeyManager.setApiKey(apiKey.trim());

      // 测试 API 密钥
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
      await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: 'test',
        config: { maxOutputTokens: 1 },
      });

      // 测试成功
      setSaveStatus('success');
      setSaveMessage('API 密钥验证成功！');
      ApiKeyManager.setApiKey(apiKey.trim()); // 保存密钥
      loadApiKeyInfo();
      
      setTimeout(() => {
        setSaveStatus(null);
        setSaveMessage('');
      }, 3000);
    } catch (error: any) {
      setSaveStatus('error');
      if (error.message?.includes('API_KEY') || error.message?.includes('api key')) {
        setSaveMessage('API 密钥无效或已过期');
      } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
        setSaveMessage('API 配额已用完');
      } else {
        setSaveMessage(`验证失败：${error.message || '未知错误'}`);
      }
      setTimeout(() => {
        setSaveStatus(null);
        setSaveMessage('');
      }, 5000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <SettingsIcon className="w-8 h-8 text-blue-400" />
          设置
        </h2>
        <p className="text-slate-400">管理您的 API 密钥和应用偏好</p>
      </div>

      {/* API 密钥设置 */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <Key className="w-6 h-6 text-blue-400" />
          <h3 className="text-xl font-bold text-white">Gemini API 密钥</h3>
        </div>

        <p className="text-slate-400 text-sm mb-4">
          设置您的 Gemini API 密钥以使用所有功能。密钥将安全地存储在浏览器本地存储中。
        </p>

        {/* 当前密钥状态 */}
        {apiKeySource !== 'none' && (
          <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300 mb-1">当前 API 密钥来源</p>
                <p className="text-xs text-slate-500">
                  {apiKeySource === 'localStorage' ? '本地存储' : '环境变量'}
                </p>
                {maskedKey && (
                  <p className="text-xs text-slate-400 font-mono mt-1">{maskedKey}</p>
                )}
              </div>
              {apiKeySource === 'localStorage' && (
                <button
                  onClick={handleRemoveApiKey}
                  className="text-slate-400 hover:text-red-400 transition-colors"
                  title="删除保存的密钥"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* API 密钥输入 */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-300 mb-2">
              {apiKeySource === 'localStorage' ? '更新 API 密钥' : '输入 API 密钥'}
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="输入您的 Gemini API 密钥"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 pr-12 text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                {showApiKey ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              密钥将保存在浏览器本地存储中，不会上传到服务器。
            </p>
          </div>

          {/* 状态消息 */}
          {saveStatus && (
            <div
              className={`p-3 rounded-lg flex items-center gap-2 ${
                saveStatus === 'success'
                  ? 'bg-green-900/20 border border-green-700 text-green-300'
                  : 'bg-red-900/20 border border-red-700 text-red-300'
              }`}
            >
              {saveStatus === 'success' ? (
                <Check className="w-5 h-5" />
              ) : (
                <AlertCircle className="w-5 h-5" />
              )}
              <span className="text-sm">{saveMessage}</span>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <Button
              onClick={handleSaveApiKey}
              disabled={!apiKey.trim() || isSaving}
              isLoading={isSaving}
            >
              {apiKeySource === 'localStorage' ? '更新密钥' : '保存密钥'}
            </Button>
            <Button
              onClick={handleTestApiKey}
              disabled={!apiKey.trim() || isSaving}
              variant="secondary"
              isLoading={isSaving}
            >
              验证密钥
            </Button>
            <a
              href="https://ai.google.dev/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              获取 API 密钥
            </a>
          </div>
        </div>

        {/* 说明 */}
        <div className="mt-6 p-4 bg-blue-900/20 border border-blue-700/30 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-200">
              <p className="font-semibold mb-1">安全提示</p>
              <ul className="list-disc list-inside space-y-1 text-blue-300/80">
                <li>API 密钥仅存储在您的浏览器本地，不会上传到任何服务器</li>
                <li>请勿在公共计算机上保存 API 密钥</li>
                <li>如果密钥泄露，请立即在 Google AI Studio 中重新生成</li>
                <li>您也可以使用环境变量 <code className="bg-slate-800 px-1 rounded">GEMINI_API_KEY</code> 设置密钥</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 用户信息 */}
      {user && (
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <User className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-bold text-white">用户信息</h3>
          </div>
          <div className="space-y-3">
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">用户名</p>
              <p className="text-white font-semibold">{user.username}</p>
            </div>
            {user.email && (
              <div className="p-4 bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-400 mb-1">邮箱</p>
                <p className="text-white">{user.email}</p>
              </div>
            )}
            <div className="p-4 bg-slate-800/50 rounded-lg">
              <p className="text-sm text-slate-400 mb-1">注册时间</p>
              <p className="text-white text-sm">{new Date(user.createdAt).toLocaleString('zh-CN')}</p>
            </div>
          </div>
        </div>
      )}

      {/* 其他设置 */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
        <h3 className="text-xl font-bold text-white mb-4">其他设置</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
            <div>
              <p className="text-sm font-semibold text-slate-300">清除所有数据</p>
              <p className="text-xs text-slate-500">删除当前用户的所有历史记录、模板和偏好设置</p>
            </div>
            <Button
              variant="secondary"
              onClick={() => {
                if (confirm('确定要清除当前用户的所有数据吗？此操作不可恢复。')) {
                  // 只清除当前用户的数据
                  const userStorageKey = AuthService.getUserStorageKey('');
                  // 清除用户特定的历史记录
                  Storage.remove(AuthService.getUserStorageKey(STORAGE_KEYS.PLAYGROUND_HISTORY));
                  Storage.remove(AuthService.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY));
                  Storage.remove(AuthService.getUserStorageKey(STORAGE_KEYS.CUSTOM_TEMPLATES));
                  Storage.remove(AuthService.getUserStorageKey(STORAGE_KEYS.USER_PREFERENCES));
                  // 清除 API 密钥（如果按用户存储）
                  if (user) {
                    Storage.remove(AuthService.getUserStorageKey(STORAGE_KEYS.API_KEY));
                  }
                  window.location.reload();
                }
              }}
            >
              清除
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

