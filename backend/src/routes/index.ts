/**
 * API 路由
 */

import { Router } from 'express';
import { geminiRoutes } from './gemini';

export const apiRoutes = Router();

// 注册子路由
apiRoutes.use('/gemini', geminiRoutes);

// API 信息
apiRoutes.get('/', (req, res) => {
  res.json({
    name: 'AI Studio Trainer API',
    version: '1.0.0',
    endpoints: {
      gemini: '/api/gemini',
    },
  });
});


