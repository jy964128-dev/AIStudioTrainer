import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { TRAINER_SYSTEM_INSTRUCTION } from '../constants';
import { ApiKeyManager } from '../utils/apiKeyManager';

// We do not instantiate 'ai' globally anymore for generateContent/generateVideos to ensure we pick up the latest API key if it changes.
// However, for the Trainer Chat, we might need a persistent one or re-create it.

export const generateContent = async (
  modelId: string,
  prompt: string,
  systemInstruction?: string,
  temperature?: number
): Promise<string> => {
  try {
    // 优先使用用户设置的 API 密钥，否则使用环境变量
    const apiKey = ApiKeyManager.getApiKey();
    if (!apiKey) {
      throw new Error('API 密钥未配置。请在设置页面配置 API 密钥。');
    }
    
    // Re-initialize to ensure we use the latest injected key (e.g. after Veo key selection)
    const ai = new GoogleGenAI({ apiKey });
    
    // Handle Veo Video Models
    if (modelId.includes('veo')) {
       let operation = await ai.models.generateVideos({
         model: modelId,
         prompt: prompt,
         config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: '16:9'
         }
       });

       // Poll for completion
       while (!operation.done) {
         await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
         operation = await ai.operations.getVideosOperation({operation: operation});
       }

       const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
       if (!videoUri) {
         throw new Error("视频生成未能返回 URI。");
       }
       
      // Append API Key for playback
      return `${videoUri}&key=${apiKey}`;
    }

    // Handle Text/Image Models
    const isImageModel = modelId.includes('image');
    
    // Image models often do not support system instructions or specific text configs.
    const config: any = {
      temperature: temperature,
    };

    if (systemInstruction && !isImageModel) {
      config.systemInstruction = systemInstruction;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: config,
    });
    
    // Check for candidates
    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content?.parts || [];
      
      for (const part of parts) {
        // Handle Image Response
        if (part.inlineData) {
          const mimeType = part.inlineData.mimeType || 'image/png';
          const data = part.inlineData.data;
          // Return as Markdown image syntax
          return `![Generated Image](data:${mimeType};base64,${data})`;
        }
        
        // Handle Text Response
        if (part.text) {
          return part.text;
        }
      }
    }

    return response.text || "未生成响应。";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "生成内容失败");
  }
};

export const createTrainerChat = () => {
  // 优先使用用户设置的 API 密钥，否则使用环境变量
  const apiKey = ApiKeyManager.getApiKey();
  if (!apiKey) {
    console.error("API Key not found. Please set API key in Settings page or .env.local");
    throw new Error("API 密钥未配置。请在设置页面配置 API 密钥，或在 .env.local 文件中设置 GEMINI_API_KEY");
  }
  
  const ai = new GoogleGenAI({ apiKey });
  const chat: Chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: TRAINER_SYSTEM_INSTRUCTION,
    },
  });
  return chat;
};

export const sendMessageToTrainer = async (chat: Chat, message: string): Promise<string> => {
  try {
    const response: GenerateContentResponse = await chat.sendMessage({ message });
    
    // 检查响应格式，从 candidates 中提取文本（与 generateContent 保持一致）
    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content?.parts || [];
      
      for (const part of parts) {
        if (part.text) {
          return part.text;
        }
      }
    }
    
    // 如果 candidates 中没有文本，尝试使用 response.text（如果存在）
    if (response.text) {
      return response.text;
    }
    
    return "我无法生成响应。";
  } catch (error: any) {
    console.error("Chat Error:", error);
    console.error("Error details:", {
      message: error.message,
      code: error.code,
      status: error.status,
      response: error.response,
    });
    
    // 返回更详细的错误信息
    if (error.message) {
      if (error.message.includes('API_KEY') || error.message.includes('api key')) {
        return "错误：API 密钥未配置或无效。请检查环境变量 GEMINI_API_KEY。";
      }
      if (error.message.includes('quota') || error.message.includes('limit')) {
        return "错误：API 配额已用完或达到限制。";
      }
      if (error.message.includes('network') || error.message.includes('fetch')) {
        return "错误：网络连接失败，请检查网络设置。";
      }
      return `错误：${error.message}`;
    }
    
    return "抱歉，我在回答时遇到了错误。请检查控制台获取详细信息。";
  }
};