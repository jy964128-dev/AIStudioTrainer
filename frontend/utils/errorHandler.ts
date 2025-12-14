/**
 * 错误处理工具
 */

export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  API_ERROR = 'API_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTH_ERROR = 'AUTH_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export interface AppError {
  type: ErrorType;
  message: string;
  originalError?: any;
  timestamp: number;
}

export class ErrorHandler {
  /**
   * 创建标准化的错误对象
   */
  static createError(
    type: ErrorType,
    message: string,
    originalError?: any
  ): AppError {
    return {
      type,
      message,
      originalError,
      timestamp: Date.now(),
    };
  }

  /**
   * 处理 API 错误
   */
  static handleApiError(error: any): AppError {
    if (error?.response?.status === 401) {
      return this.createError(
        ErrorType.AUTH_ERROR,
        'API 密钥无效或已过期，请检查配置。',
        error
      );
    }

    if (error?.response?.status === 429) {
      return this.createError(
        ErrorType.API_ERROR,
        '请求过于频繁，请稍后再试。',
        error
      );
    }

    if (error?.message?.includes('Requested entity was not found')) {
      return this.createError(
        ErrorType.API_ERROR,
        '请选择付费项目的 API 密钥，然后重试。',
        error
      );
    }

    if (error?.message) {
      return this.createError(ErrorType.API_ERROR, error.message, error);
    }

    return this.createError(
      ErrorType.UNKNOWN_ERROR,
      '发生未知错误，请稍后重试。',
      error
    );
  }

  /**
   * 处理网络错误
   */
  static handleNetworkError(error: any): AppError {
    return this.createError(
      ErrorType.NETWORK_ERROR,
      '网络连接失败，请检查网络设置。',
      error
    );
  }

  /**
   * 记录错误到控制台（生产环境可替换为日志服务）
   */
  static logError(error: AppError): void {
    if (process.env.NODE_ENV === 'development') {
      console.error('[Error Handler]', {
        type: error.type,
        message: error.message,
        timestamp: new Date(error.timestamp).toISOString(),
        originalError: error.originalError,
      });
    }
    // 生产环境可以发送到日志服务
    // logService.send(error);
  }

  /**
   * 获取用户友好的错误消息
   */
  static getUserFriendlyMessage(error: AppError): string {
    return error.message;
  }
}

