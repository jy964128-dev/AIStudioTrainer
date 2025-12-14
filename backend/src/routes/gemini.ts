/**
 * Gemini API 路由
 */

import { Router, Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';
import { createError } from '../middleware/errorHandler';
import { validateRequest, ValidationRule } from '../middleware/validateRequest';
import { logger } from '../utils/logger';

export const geminiRoutes = Router();

// 初始化 Gemini 客户端
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw createError('GEMINI_API_KEY 未配置', 500);
  }
  return new GoogleGenAI({ apiKey });
};

// 生成内容
const generateContentRules: ValidationRule[] = [
  { field: 'modelId', required: true, type: 'string' },
  { field: 'prompt', required: true, type: 'string', minLength: 1, maxLength: 10000 },
  { field: 'systemInstruction', required: false, type: 'string', maxLength: 5000 },
  { field: 'temperature', required: false, type: 'number', min: 0, max: 2 },
];

geminiRoutes.post(
  '/generate',
  validateRequest(generateContentRules),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { modelId, prompt, systemInstruction, temperature = 1 } = req.body;

      const ai = getGeminiClient();

      // 处理视频模型
      if (modelId.includes('veo')) {
        const operation = await ai.models.generateVideos({
          model: modelId,
          prompt,
          config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9',
          },
        });

        // 轮询直到完成
        let currentOperation = operation;
        while (!currentOperation.done) {
          await new Promise((resolve) => setTimeout(resolve, 5000));
          currentOperation = await ai.operations.getVideosOperation({
            operation: currentOperation,
          });
        }

        const videoUri = currentOperation.response?.generatedVideos?.[0]?.video?.uri;
        if (!videoUri) {
          throw createError('视频生成失败', 500);
        }

        return res.json({
          success: true,
          data: {
            type: 'video',
            uri: videoUri,
          },
        });
      }

      // 处理文本/图像模型
      const config: any = {
        temperature,
      };

      if (systemInstruction && !modelId.includes('image')) {
        config.systemInstruction = systemInstruction;
      }

      const response = await ai.models.generateContent({
        model: modelId,
        contents: prompt,
        config,
      });

      if (!response.candidates || response.candidates.length === 0) {
        throw createError('未生成响应', 500);
      }

      const parts = response.candidates[0].content?.parts || [];
      const result: any = {
        type: 'text',
        text: '',
        image: null,
      };

      for (const part of parts) {
        if (part.inlineData) {
          result.type = 'image';
          result.image = {
            mimeType: part.inlineData.mimeType || 'image/png',
            data: part.inlineData.data,
          };
        } else if (part.text) {
          result.text += part.text;
        }
      }

      logger.info('内容生成成功', { modelId, hasImage: !!result.image });

      res.json({
        success: true,
        data: result,
      });
    } catch (error: any) {
      logger.error('生成内容失败', { error: error.message });
      next(error);
    }
  }
);

// 创建聊天会话
const createChatRules: ValidationRule[] = [
  { field: 'modelId', required: false, type: 'string' },
  { field: 'systemInstruction', required: false, type: 'string', maxLength: 5000 },
];

geminiRoutes.post(
  '/chat/create',
  validateRequest(createChatRules),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { modelId = 'gemini-2.5-flash', systemInstruction } = req.body;

      const ai = getGeminiClient();
      const chat = ai.chats.create({
        model: modelId,
        config: {
          ...(systemInstruction && { systemInstruction }),
        },
      });

      // 注意：在实际应用中，应该保存聊天会话 ID 以便后续使用
      // 这里简化处理，返回成功响应
      res.json({
        success: true,
        message: '聊天会话已创建（注意：此实现需要会话管理）',
      });
    } catch (error: any) {
      logger.error('创建聊天会话失败', { error: error.message });
      next(error);
    }
  }
);

// 健康检查
geminiRoutes.get('/health', (req: Request, res: Response) => {
  const hasApiKey = !!process.env.GEMINI_API_KEY;
  res.json({
    status: hasApiKey ? 'ok' : 'error',
    message: hasApiKey ? 'Gemini API 配置正常' : 'Gemini API 密钥未配置',
  });
});


