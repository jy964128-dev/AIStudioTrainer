/**
 * API 密钥管理工具
 * 支持从 localStorage 或环境变量读取 API 密钥
 */

import { Storage } from './storage';
import { STORAGE_KEYS } from './constants';
import { Validation } from './validation';
import { AuthService } from '../services/authService';

export class ApiKeyManager {
  /**
   * 获取 API 密钥
   * 优先级：localStorage > 环境变量
   */
  static getApiKey(): string | null {
    // 优先从用户特定的 localStorage 读取
    const userStorageKey = AuthService.getUserStorageKey(STORAGE_KEYS.API_KEY);
    const storedKey = Storage.get<string>(userStorageKey);
    if (storedKey && Validation.isValidApiKey(storedKey)) {
      return storedKey;
    }

    // 回退到全局存储（兼容旧数据）
    const globalKey = Storage.get<string>(STORAGE_KEYS.API_KEY);
    if (globalKey && Validation.isValidApiKey(globalKey)) {
      return globalKey;
    }

    // 回退到环境变量
    const envKey = (process.env.API_KEY || process.env.GEMINI_API_KEY) as string | undefined;
    if (envKey && Validation.isValidApiKey(envKey)) {
      return envKey;
    }

    return null;
  }

  /**
   * 设置 API 密钥到 localStorage
   */
  static setApiKey(apiKey: string): boolean {
    if (!Validation.isValidApiKey(apiKey)) {
      return false;
    }

    try {
      // 保存到用户特定的存储键
      const userStorageKey = AuthService.getUserStorageKey(STORAGE_KEYS.API_KEY);
      Storage.set(userStorageKey, apiKey);
      return true;
    } catch (error) {
      console.error('Failed to save API key:', error);
      return false;
    }
  }

  /**
   * 删除存储的 API 密钥
   */
  static removeApiKey(): void {
    const userStorageKey = AuthService.getUserStorageKey(STORAGE_KEYS.API_KEY);
    Storage.remove(userStorageKey);
    // 也清除全局存储（兼容）
    Storage.remove(STORAGE_KEYS.API_KEY);
  }

  /**
   * 检查 API 密钥是否已设置
   */
  static hasApiKey(): boolean {
    return this.getApiKey() !== null;
  }

  /**
   * 验证 API 密钥格式
   */
  static validateApiKey(apiKey: string): {
    isValid: boolean;
    error?: string;
  } {
    if (!apiKey || apiKey.trim().length === 0) {
      return {
        isValid: false,
        error: 'API 密钥不能为空',
      };
    }

    if (!Validation.isValidApiKey(apiKey)) {
      return {
        isValid: false,
        error: 'API 密钥格式无效',
      };
    }

    return { isValid: true };
  }

  /**
   * 获取 API 密钥来源（用于显示）
   */
  static getApiKeySource(): 'localStorage' | 'environment' | 'none' {
    const userStorageKey = AuthService.getUserStorageKey(STORAGE_KEYS.API_KEY);
    const storedKey = Storage.get<string>(userStorageKey);
    if (storedKey) {
      return 'localStorage';
    }

    // 检查全局存储（兼容）
    const globalKey = Storage.get<string>(STORAGE_KEYS.API_KEY);
    if (globalKey) {
      return 'localStorage';
    }

    const envKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (envKey) {
      return 'environment';
    }

    return 'none';
  }

  /**
   * 获取 API 密钥的掩码版本（用于显示，隐藏中间部分）
   */
  static getMaskedApiKey(): string | null {
    const key = this.getApiKey();
    if (!key) return null;

    if (key.length <= 8) {
      return '****';
    }

    const start = key.substring(0, 4);
    const end = key.substring(key.length - 4);
    return `${start}${'*'.repeat(Math.max(0, key.length - 8))}${end}`;
  }
}

