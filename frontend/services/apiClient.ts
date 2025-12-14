/**
 * API 客户端封装
 * 用于统一处理 API 请求、错误处理和重试逻辑
 */

import { ErrorHandler, ErrorType } from '../utils/errorHandler';
import { API_CONFIG } from '../utils/constants';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
}

interface ApiResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
}

export class ApiClient {
  private baseURL: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseURL: string = '') {
    this.baseURL = baseURL;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
    };
  }

  /**
   * 设置默认请求头
   */
  setDefaultHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  /**
   * 执行请求
   */
  private async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      timeout = API_CONFIG.TIMEOUT,
      retries = API_CONFIG.MAX_RETRIES,
    } = options;

    const url = `${this.baseURL}${endpoint}`;
    const requestHeaders = {
      ...this.defaultHeaders,
      ...headers,
    };

    let lastError: any;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(url, {
          method,
          headers: requestHeaders,
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw {
            status: response.status,
            statusText: response.statusText,
            data: errorData,
          };
        }

        const data = await response.json().catch(() => null);

        return {
          data: data as T,
          status: response.status,
          statusText: response.statusText,
        };
      } catch (error: any) {
        lastError = error;

        // 如果是最后一次尝试，抛出错误
        if (attempt === retries) {
          break;
        }

        // 如果是网络错误或超时，等待后重试
        if (error.name === 'AbortError' || error.name === 'TypeError') {
          await this.delay(API_CONFIG.RETRY_DELAY * (attempt + 1));
          continue;
        }

        // 如果是 4xx 错误（客户端错误），不重试
        if (error.status >= 400 && error.status < 500) {
          break;
        }

        // 其他错误，等待后重试
        await this.delay(API_CONFIG.RETRY_DELAY * (attempt + 1));
      }
    }

    // 处理最终错误
    if (lastError?.name === 'AbortError') {
      throw ErrorHandler.handleNetworkError(
        new Error('请求超时')
      );
    }

    if (lastError?.status) {
      throw ErrorHandler.handleApiError(lastError);
    }

    throw ErrorHandler.handleNetworkError(lastError);
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * GET 请求
   */
  async get<T>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  /**
   * POST 请求
   */
  async post<T>(endpoint: string, body?: any, options?: Omit<RequestOptions, 'method'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body });
  }

  /**
   * PUT 请求
   */
  async put<T>(endpoint: string, body?: any, options?: Omit<RequestOptions, 'method'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body });
  }

  /**
   * DELETE 请求
   */
  async delete<T>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'body'>): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

// 创建默认实例
export const apiClient = new ApiClient();


