/**
 * 用户认证服务
 * 本地登录系统实现
 */

import { Storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { User, Session } from '../types';

// 简单的密码哈希函数（演示用途，生产环境应使用 bcrypt）
const simpleHash = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
};

// 生成会话 token
const generateToken = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
};

export class AuthService {
  /**
   * 注册新用户
   */
  static register(username: string, password: string, email?: string): { success: boolean; user?: User; error?: string } {
    // 验证输入
    if (!username || username.trim().length < 3) {
      return { success: false, error: '用户名至少需要 3 个字符' };
    }

    if (!password || password.length < 6) {
      return { success: false, error: '密码至少需要 6 个字符' };
    }

    // 检查用户名是否已存在
    const users = this.getAllUsers();
    if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
      return { success: false, error: '用户名已存在' };
    }

    // 创建新用户
    const newUser: User & { passwordHash: string } = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      username: username.trim(),
      email: email?.trim(),
      passwordHash: simpleHash(password),
      createdAt: Date.now(),
      lastLoginAt: Date.now(),
    };

    // 保存用户
    users.push(newUser);
    Storage.set(STORAGE_KEYS.USERS, users);

    // 自动登录
    const { user } = this.login(username, password);
    if (user) {
      return { success: true, user };
    }

    return { success: false, error: '注册成功，但登录失败' };
  }

  /**
   * 用户登录
   */
  static login(username: string, password: string, rememberMe: boolean = false): { success: boolean; user?: User; session?: Session; error?: string } {
    if (!username || !password) {
      return { success: false, error: '请输入用户名和密码' };
    }

    const users = this.getAllUsers();
    const user = users.find(
      u => u.username.toLowerCase() === username.toLowerCase() &&
           (u as any).passwordHash === simpleHash(password)
    );

    if (!user) {
      return { success: false, error: '用户名或密码错误' };
    }

    // 更新最后登录时间
    user.lastLoginAt = Date.now();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      Storage.set(STORAGE_KEYS.USERS, users);
    }

    // 创建会话
    const expiresAt = rememberMe 
      ? Date.now() + (30 * 24 * 60 * 60 * 1000) // 30 天
      : Date.now() + (24 * 60 * 60 * 1000); // 1 天

    const session: Session = {
      userId: user.id,
      token: generateToken(),
      expiresAt,
    };

    // 保存会话
    Storage.set(STORAGE_KEYS.CURRENT_SESSION, session);

    // 返回用户信息（不包含密码）
    const { passwordHash, ...userInfo } = user as any;
    return { success: true, user: userInfo as User, session };
  }

  /**
   * 登出
   */
  static logout(): void {
    Storage.remove(STORAGE_KEYS.CURRENT_SESSION);
  }

  /**
   * 获取当前登录用户
   */
  static getCurrentUser(): User | null {
    const session = Storage.get<Session>(STORAGE_KEYS.CURRENT_SESSION);
    if (!session) {
      return null;
    }

    // 检查会话是否过期
    if (session.expiresAt < Date.now()) {
      this.logout();
      return null;
    }

    const users = this.getAllUsers();
    const user = users.find(u => u.id === session.userId);
    if (!user) {
      this.logout();
      return null;
    }

    // 返回用户信息（不包含密码）
    const { passwordHash, ...userInfo } = user as any;
    return userInfo as User;
  }

  /**
   * 检查是否已登录
   */
  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  /**
   * 获取当前会话
   */
  static getCurrentSession(): Session | null {
    const session = Storage.get<Session>(STORAGE_KEYS.CURRENT_SESSION);
    if (!session || session.expiresAt < Date.now()) {
      return null;
    }
    return session;
  }

  /**
   * 获取所有用户（仅用于内部）
   */
  private static getAllUsers(): Array<User & { passwordHash: string }> {
    return Storage.get<Array<User & { passwordHash: string }>>(STORAGE_KEYS.USERS, []);
  }

  /**
   * 更新用户信息
   */
  static updateUser(userId: string, updates: Partial<User>): boolean {
    const users = this.getAllUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      return false;
    }

    users[userIndex] = {
      ...users[userIndex],
      ...updates,
    };

    Storage.set(STORAGE_KEYS.USERS, users);
    return true;
  }

  /**
   * 删除用户（仅用于演示，实际应谨慎）
   */
  static deleteUser(userId: string): boolean {
    const users = this.getAllUsers();
    const filtered = users.filter(u => u.id !== userId);
    
    if (filtered.length === users.length) {
      return false;
    }

    Storage.set(STORAGE_KEYS.USERS, filtered);
    
    // 如果删除的是当前用户，登出
    const currentUser = this.getCurrentUser();
    if (currentUser?.id === userId) {
      this.logout();
    }

    return true;
  }

  /**
   * 获取用户特定的存储键
   */
  static getUserStorageKey(baseKey: string, userId?: string): string {
    const currentUserId = userId || this.getCurrentUser()?.id;
    if (!currentUserId) {
      return baseKey;
    }
    return `${baseKey}_${currentUserId}`;
  }
}


