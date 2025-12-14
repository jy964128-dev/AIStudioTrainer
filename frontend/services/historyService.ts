/**
 * 历史记录管理服务
 */

import { Storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { PlaygroundHistory, ChatHistory, HistoryItem, HistoryType } from '../types';
import { AuthService } from './authService';

export class HistoryService {
  /**
   * 获取用户特定的存储键
   */
  private static getUserStorageKey(baseKey: string): string {
    const user = AuthService.getCurrentUser();
    if (!user) {
      return baseKey; // 未登录时使用默认键
    }
    return `${baseKey}_${user.id}`;
  }

  /**
   * 保存 Playground 历史记录
   */
  static savePlaygroundHistory(history: Omit<PlaygroundHistory, 'id' | 'createdAt' | 'updatedAt'>): PlaygroundHistory {
    const newHistory: PlaygroundHistory = {
      ...history,
      id: `playground_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const histories = this.getPlaygroundHistories();
    histories.unshift(newHistory); // 最新的在前面
    
    // 限制最多保存 100 条记录
    const limitedHistories = histories.slice(0, 100);
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: limitedHistories,
      chat: this.getChatHistories(),
    });

    return newHistory;
  }

  /**
   * 更新 Playground 历史记录
   */
  static updatePlaygroundHistory(id: string, updates: Partial<PlaygroundHistory>): boolean {
    const histories = this.getPlaygroundHistories();
    const index = histories.findIndex(h => h.id === id);
    
    if (index === -1) return false;

    histories[index] = {
      ...histories[index],
      ...updates,
      updatedAt: Date.now(),
    };

    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: histories,
      chat: this.getChatHistories(),
    });

    return true;
  }

  /**
   * 获取所有 Playground 历史记录
   */
  static getPlaygroundHistories(): PlaygroundHistory[] {
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    const data = Storage.get<{ playground?: PlaygroundHistory[]; chat?: ChatHistory[] }>(
      storageKey,
      { playground: [], chat: [] }
    );
    return data?.playground || [];
  }

  /**
   * 保存 Chat 历史记录
   */
  static saveChatHistory(history: Omit<ChatHistory, 'id' | 'createdAt' | 'updatedAt'>): ChatHistory {
    const newHistory: ChatHistory = {
      ...history,
      id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const histories = this.getChatHistories();
    histories.unshift(newHistory);
    
    // 限制最多保存 50 条对话记录
    const limitedHistories = histories.slice(0, 50);
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: this.getPlaygroundHistories(),
      chat: limitedHistories,
    });

    return newHistory;
  }

  /**
   * 更新 Chat 历史记录
   */
  static updateChatHistory(id: string, updates: Partial<ChatHistory>): boolean {
    const histories = this.getChatHistories();
    const index = histories.findIndex(h => h.id === id);
    
    if (index === -1) return false;

    histories[index] = {
      ...histories[index],
      ...updates,
      updatedAt: Date.now(),
    };

    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: this.getPlaygroundHistories(),
      chat: histories,
    });

    return true;
  }

  /**
   * 获取所有 Chat 历史记录
   */
  static getChatHistories(): ChatHistory[] {
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    const data = Storage.get<{ playground?: PlaygroundHistory[]; chat?: ChatHistory[] }>(
      storageKey,
      { playground: [], chat: [] }
    );
    return data?.chat || [];
  }

  /**
   * 删除 Playground 历史记录
   */
  static deletePlaygroundHistory(id: string): boolean {
    const histories = this.getPlaygroundHistories();
    const filtered = histories.filter(h => h.id !== id);
    
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: filtered,
      chat: this.getChatHistories(),
    });

    return filtered.length < histories.length;
  }

  /**
   * 删除 Chat 历史记录
   */
  static deleteChatHistory(id: string): boolean {
    const histories = this.getChatHistories();
    const filtered = histories.filter(h => h.id !== id);
    
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: this.getPlaygroundHistories(),
      chat: filtered,
    });

    return filtered.length < histories.length;
  }

  /**
   * 获取单个 Playground 历史记录
   */
  static getPlaygroundHistory(id: string): PlaygroundHistory | null {
    const histories = this.getPlaygroundHistories();
    return histories.find(h => h.id === id) || null;
  }

  /**
   * 获取单个 Chat 历史记录
   */
  static getChatHistory(id: string): ChatHistory | null {
    const histories = this.getChatHistories();
    return histories.find(h => h.id === id) || null;
  }

  /**
   * 清空所有历史记录
   */
  static clearAllHistory(): void {
    const storageKey = this.getUserStorageKey(STORAGE_KEYS.CHAT_HISTORY);
    Storage.set(storageKey, {
      playground: [],
      chat: [],
    });
  }

  /**
   * 获取所有历史记录（按时间排序）
   */
  static getAllHistories(): HistoryItem[] {
    const playground = this.getPlaygroundHistories();
    const chat = this.getChatHistories();
    
    return [...playground, ...chat].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  /**
   * 根据类型获取历史记录
   */
  static getHistoriesByType(type: HistoryType): HistoryItem[] {
    if (type === 'playground') {
      return this.getPlaygroundHistories();
    } else {
      return this.getChatHistories();
    }
  }

  /**
   * 搜索历史记录
   */
  static searchHistories(query: string, type?: HistoryType): HistoryItem[] {
    const histories = type 
      ? this.getHistoriesByType(type)
      : this.getAllHistories();
    
    if (!query.trim()) return histories;

    const lowerQuery = query.toLowerCase();
    return histories.filter(item => {
      if ('playground' in item) {
        const h = item as PlaygroundHistory;
        return (
          h.title.toLowerCase().includes(lowerQuery) ||
          h.prompt.toLowerCase().includes(lowerQuery) ||
          h.systemInstruction.toLowerCase().includes(lowerQuery) ||
          (h.response && h.response.toLowerCase().includes(lowerQuery))
        );
      } else {
        const h = item as ChatHistory;
        return (
          h.title.toLowerCase().includes(lowerQuery) ||
          h.messages.some(msg => msg.text.toLowerCase().includes(lowerQuery))
        );
      }
    });
  }
}

