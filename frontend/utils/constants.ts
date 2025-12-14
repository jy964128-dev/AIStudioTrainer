/**
 * 应用常量
 */

export const APP_CONFIG = {
  NAME: 'AI Studio Trainer',
  VERSION: '1.0.0',
  DESCRIPTION: '掌握 Google AI Studio 和 Gemini API 的交互式教育指南和演练场',
} as const;

export const STORAGE_KEYS = {
  CUSTOM_TEMPLATES: 'custom_templates',
  USER_PREFERENCES: 'user_preferences',
  RECENT_MODELS: 'recent_models',
  CHAT_HISTORY: 'chat_history',
  API_KEY: 'api_key', // 存储用户设置的 API 密钥
  USERS: 'users', // 存储所有用户数据
  CURRENT_SESSION: 'current_session', // 当前登录会话
} as const;

export const API_CONFIG = {
  TIMEOUT: 30000, // 30 秒
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, // 1 秒
} as const;

export const VALIDATION_LIMITS = {
  PROMPT_MAX_LENGTH: 10000,
  SYSTEM_INSTRUCTION_MAX_LENGTH: 5000,
  TEMPLATE_NAME_MAX_LENGTH: 50,
} as const;

export const TOKEN_ESTIMATION = {
  CHARS_PER_TOKEN: 4, // 粗略估计：4 个字符 = 1 token
  IMAGE_GENERATION_TOKENS: 1000,
  VIDEO_GENERATION_TOKENS: 5000,
} as const;

