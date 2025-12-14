/**
 * 速率限制中间件
 */

import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';
import { logger } from '../utils/logger';

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10); // 默认 15 分钟
const maxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10); // 默认 100 次请求

export const rateLimiter = rateLimit({
  windowMs,
  max: maxRequests,
  message: {
    error: '请求过于频繁',
    message: `在 ${Math.floor(windowMs / 1000 / 60)} 分钟内最多允许 ${maxRequests} 次请求`,
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response) => {
    logger.warn('速率限制触发', {
      ip: req.ip,
      path: req.path,
    });
    res.status(429).json({
      error: '请求过于频繁',
      message: `在 ${Math.floor(windowMs / 1000 / 60)} 分钟内最多允许 ${maxRequests} 次请求`,
    });
  },
});


