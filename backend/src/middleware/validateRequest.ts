/**
 * 请求验证中间件
 */

import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler';

export interface ValidationRule {
  field: string;
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'object' | 'array';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export const validateRequest = (rules: ValidationRule[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = req.body[rule.field] ?? req.query[rule.field];

      // 必填验证
      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push(`字段 ${rule.field} 是必填的`);
        continue;
      }

      // 如果字段不存在且不是必填，跳过其他验证
      if (value === undefined || value === null) {
        continue;
      }

      // 类型验证
      if (rule.type) {
        const typeMap: Record<string, string> = {
          string: 'string',
          number: 'number',
          boolean: 'boolean',
          object: 'object',
          array: 'array',
        };

        const actualType = Array.isArray(value) ? 'array' : typeof value;
        if (actualType !== typeMap[rule.type]) {
          errors.push(`字段 ${rule.field} 必须是 ${rule.type} 类型`);
          continue;
        }
      }

      // 字符串长度验证
      if (rule.type === 'string' && typeof value === 'string') {
        if (rule.minLength && value.length < rule.minLength) {
          errors.push(`字段 ${rule.field} 长度不能少于 ${rule.minLength} 个字符`);
        }
        if (rule.maxLength && value.length > rule.maxLength) {
          errors.push(`字段 ${rule.field} 长度不能超过 ${rule.maxLength} 个字符`);
        }
        if (rule.pattern && !rule.pattern.test(value)) {
          errors.push(`字段 ${rule.field} 格式不正确`);
        }
      }

      // 数字范围验证
      if (rule.type === 'number' && typeof value === 'number') {
        if (rule.min !== undefined && value < rule.min) {
          errors.push(`字段 ${rule.field} 不能小于 ${rule.min}`);
        }
        if (rule.max !== undefined && value > rule.max) {
          errors.push(`字段 ${rule.field} 不能大于 ${rule.max}`);
        }
      }

      // 自定义验证
      if (rule.custom) {
        const result = rule.custom(value);
        if (result !== true) {
          errors.push(result || `字段 ${rule.field} 验证失败`);
        }
      }
    }

    if (errors.length > 0) {
      return next(createError(errors.join('; '), 400));
    }

    next();
  };
};


