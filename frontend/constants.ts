import { ModelConfig } from './types';

export const AVAILABLE_MODELS: ModelConfig[] = [
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    description: '适用于各种任务的快速且通用的性能。最适合高频、低延迟的应用。',
    capabilities: ['快速推理', '多模态', '高性价比'],
    maxOutputTokens: 8192
  },
  {
    id: 'gemini-flash-lite-latest',
    name: 'Gemini Flash Lite',
    description: '极具成本效益的模型，专为高频、简单的任务（如分类和提取）而设计。',
    capabilities: ['高性价比', '快速推理'],
    maxOutputTokens: 8192
  },
  {
    id: 'gemini-3-pro-preview',
    name: 'Gemini 3.0 Pro',
    description: '复杂推理、编码和创造性任务的一流性能。',
    capabilities: ['复杂推理', '编码', '数学', '数据提取'],
    maxOutputTokens: 8192
  },
  {
    id: 'gemini-2.5-flash-image',
    name: 'Gemini Flash Image',
    description: '用于生成和编辑图像的专用模型。',
    capabilities: ['图像生成', '图像编辑'],
    maxOutputTokens: 2048
  },
  {
    id: 'gemini-3-pro-image-preview',
    name: 'Gemini 3.0 Pro Image',
    description: '支持高分辨率（最高 4K）的高质量图像生成模型。',
    capabilities: ['图像生成', '多模态'],
    maxOutputTokens: 2048
  },
  {
    id: 'veo-3.1-fast-generate-preview',
    name: 'Veo Fast',
    description: '快速生成高质量 720p 视频。需要选择付费 API 密钥。',
    capabilities: ['视频生成'],
    maxOutputTokens: 0
  },
  {
    id: 'gemini-2.5-flash-preview-tts',
    name: 'Gemini Flash TTS',
    description: '将文本转换为自然流畅的语音。',
    capabilities: ['语音生成'],
    maxOutputTokens: 8192
  }
];

export const INITIAL_SYSTEM_INSTRUCTION = `你是一个乐于助人的 AI 助手。`;

export const TRAINER_SYSTEM_INSTRUCTION = `你是一个关于 Google AI Studio 和 Gemini API 的专家级训练师。
你的目标是帮助开发者理解如何使用这些工具。
请简洁、鼓励性地回答，并在被问到时提供技术细节。
如果被问及模型，请推荐 Gemini 2.5 Flash 用于速度，Gemini 3.0 Pro 用于推理。
始终强调最佳实践，如使用系统指令和结构化提示词。
请用中文回答用户的问题。`;