/**
 * 应用全局状态管理
 */

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { ErrorHandler, ErrorType } from '../utils/errorHandler';
import { Storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { AuthService } from '../services/authService';
import { User } from '../types';

interface UserPreferences {
  theme: 'dark' | 'light';
  defaultModel?: string;
  defaultTemperature?: number;
}

interface AppContextType {
  // 错误状态
  error: string | null;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // 用户状态
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  
  // 用户偏好
  preferences: UserPreferences;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  
  // 加载状态
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [error, setErrorState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<User | null>(() => {
    return AuthService.getCurrentUser();
  });
  const [preferences, setPreferencesState] = useState<UserPreferences>(() => {
    const saved = Storage.get<UserPreferences>(STORAGE_KEYS.USER_PREFERENCES);
    return saved || {
      theme: 'dark',
      defaultTemperature: 1,
    };
  });

  // 检查登录状态
  useEffect(() => {
    const currentUser = AuthService.getCurrentUser();
    setUser(currentUser);
  }, []);

  const setError = useCallback((error: string | null) => {
    setErrorState(error);
    if (error) {
      ErrorHandler.logError(
        ErrorHandler.createError(ErrorType.UNKNOWN_ERROR, error)
      );
    }
  }, []);

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const updatePreferences = useCallback((prefs: Partial<UserPreferences>) => {
    setPreferencesState((prev) => {
      const updated = { ...prev, ...prefs };
      Storage.set(STORAGE_KEYS.USER_PREFERENCES, updated);
      return updated;
    });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const login = useCallback(async (username: string, password: string, rememberMe: boolean = false) => {
    const result = AuthService.login(username, password, rememberMe);
    if (result.success && result.user) {
      setUser(result.user);
      return { success: true };
    }
    return { success: false, error: result.error || '登录失败' };
  }, []);

  const logout = useCallback(() => {
    AuthService.logout();
    setUser(null);
  }, []);

  const value: AppContextType = {
    error,
    setError,
    clearError,
    user,
    isAuthenticated: user !== null,
    login,
    logout,
    preferences,
    updatePreferences,
    isLoading,
    setLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

