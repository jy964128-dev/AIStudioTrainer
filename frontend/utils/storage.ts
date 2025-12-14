/**
 * 本地存储工具
 */

const STORAGE_PREFIX = 'ai_studio_trainer_';

export class Storage {
  /**
   * 设置存储项
   */
  static set<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, serialized);
    } catch (error) {
      console.error(`Failed to save to localStorage: ${key}`, error);
    }
  }

  /**
   * 获取存储项
   */
  static get<T>(key: string, defaultValue?: T): T | null {
    try {
      const item = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (item === null) {
        return defaultValue ?? null;
      }
      return JSON.parse(item) as T;
    } catch (error) {
      console.error(`Failed to read from localStorage: ${key}`, error);
      return defaultValue ?? null;
    }
  }

  /**
   * 删除存储项
   */
  static remove(key: string): void {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch (error) {
      console.error(`Failed to remove from localStorage: ${key}`, error);
    }
  }

  /**
   * 清空所有应用相关的存储
   */
  static clear(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(STORAGE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Failed to clear localStorage', error);
    }
  }

  /**
   * 检查存储项是否存在
   */
  static has(key: string): boolean {
    return localStorage.getItem(`${STORAGE_PREFIX}${key}`) !== null;
  }
}


