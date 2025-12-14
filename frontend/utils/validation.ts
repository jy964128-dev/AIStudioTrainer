/**
 * 验证工具函数
 */

export class Validation {
  /**
   * 验证 API 密钥格式
   */
  static isValidApiKey(key: string | undefined | null): boolean {
    if (!key || typeof key !== 'string') {
      return false;
    }
    // Gemini API 密钥通常是字母数字字符串
    return key.trim().length > 0;
  }

  /**
   * 验证提示词长度
   */
  static validatePrompt(prompt: string, maxLength: number = 10000): {
    isValid: boolean;
    error?: string;
  } {
    if (!prompt || prompt.trim().length === 0) {
      return {
        isValid: false,
        error: '提示词不能为空',
      };
    }

    if (prompt.length > maxLength) {
      return {
        isValid: false,
        error: `提示词长度不能超过 ${maxLength} 个字符`,
      };
    }

    return { isValid: true };
  }

  /**
   * 验证温度值
   */
  static validateTemperature(temperature: number): {
    isValid: boolean;
    error?: string;
  } {
    if (typeof temperature !== 'number' || isNaN(temperature)) {
      return {
        isValid: false,
        error: '温度值必须是数字',
      };
    }

    if (temperature < 0 || temperature > 2) {
      return {
        isValid: false,
        error: '温度值必须在 0 到 2 之间',
      };
    }

    return { isValid: true };
  }

  /**
   * 验证模型 ID
   */
  static validateModelId(modelId: string, availableModels: string[]): {
    isValid: boolean;
    error?: string;
  } {
    if (!modelId || typeof modelId !== 'string') {
      return {
        isValid: false,
        error: '模型 ID 不能为空',
      };
    }

    if (!availableModels.includes(modelId)) {
      return {
        isValid: false,
        error: '无效的模型 ID',
      };
    }

    return { isValid: true };
  }
}


