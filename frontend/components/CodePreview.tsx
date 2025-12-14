import React from 'react';
import { PlaygroundState } from '../types';
import { Copy } from 'lucide-react';

interface CodePreviewProps {
  state: PlaygroundState;
}

const CodePreview: React.FC<CodePreviewProps> = ({ state }) => {
  const isImageModel = state.modelId.includes('image');
  const isVideoModel = state.modelId.includes('veo');

  let codeString = '';

  if (isVideoModel) {
    codeString = `import { GoogleGenAI } from "@google/genai";

// Ensure you have selected a paid API key using window.aistudio.openSelectKey()
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

let operation = await ai.models.generateVideos({
  model: '${state.modelId}',
  prompt: \`${state.prompt.replace(/`/g, '\\`')}\`,
  config: {
    numberOfVideos: 1,
    resolution: '720p',
    aspectRatio: '16:9'
  }
});

// Polling for completion
while (!operation.done) {
  await new Promise(resolve => setTimeout(resolve, 5000));
  operation = await ai.operations.getVideosOperation({operation: operation});
}

const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
// Append API Key to download
const videoUrl = \`\${downloadLink}&key=\${process.env.API_KEY}\`;
console.log('Video available at:', videoUrl);`;

  } else if (isImageModel) {
    codeString = `import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const response = await ai.models.generateContent({
  model: '${state.modelId}',
  contents: \`${state.prompt.replace(/`/g, '\\`')}\`,
  // System instructions are typically not used for basic image generation
  config: {
    temperature: ${state.temperature},
  },
});

// Parse the response to find the image part
for (const part of response.candidates[0].content.parts) {
  if (part.inlineData) {
    const base64Image = part.inlineData.data;
    const mimeType = part.inlineData.mimeType;
    console.log(\`Image generated: data:\${mimeType};base64,...\`);
  }
}`;
  } else {
    codeString = `import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const response = await ai.models.generateContent({
  model: '${state.modelId}',
  contents: \`${state.prompt.replace(/`/g, '\\`')}\`,
  config: {
    systemInstruction: \`${state.systemInstruction.replace(/`/g, '\\`')}\`,
    temperature: ${state.temperature},
  },
});

console.log(response.text);`;
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(codeString);
  };

  return (
    <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
        <span className="text-xs font-mono text-slate-400">TypeScript / Gemini SDK</span>
        <button 
          onClick={copyToClipboard}
          className="text-slate-400 hover:text-white transition-colors"
          title="复制到剪贴板"
        >
          <Copy className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 overflow-auto custom-scrollbar flex-grow">
        <pre className="font-mono text-sm text-blue-300">
          <code>{codeString}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodePreview;