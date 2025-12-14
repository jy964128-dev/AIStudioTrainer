import React, { useState } from 'react';
import { ModelConfig } from '../types';
import { 
  Zap, Brain, Image as ImageIcon, Check, ChevronDown, ChevronUp,
  Coins, BrainCircuit, Code, Calculator, Database, Wand2, Layers,
  AudioLines, Video
} from 'lucide-react';

interface ModelCardProps {
  model: ModelConfig;
  onSelect: (modelId: string) => void;
}

const CAPABILITY_DESCRIPTIONS: Record<string, string> = {
  '快速推理': '极低延迟响应，非常适合实时交互和高吞吐量应用。',
  '多模态': '能够理解和处理文本、图像、视频和音频等多种输入格式。',
  '高性价比': '优化了成本效率，在保持良好性能的同时大幅降低使用成本。',
  '复杂推理': '擅长处理逻辑谜题、多步骤规划和深度分析任务。',
  '编码': '精通多种编程语言，能够生成、调试和解释复杂的代码片段。',
  '数学': '具备强大的数学计算和逻辑推导能力，适合科学计算辅助。',
  '数据提取': '能够从非结构化文本中精准识别并提取结构化数据（如JSON）。',
  '图像生成': '根据文本描述创造高质量、细节丰富的图像。',
  '图像编辑': '能够根据指令修改现有图像，如替换对象或更改风格。',
  '语音生成': '将文本转换为情感丰富、自然流畅的人类语音。',
  '视频生成': '根据文本提示生成高质量的短视频内容。'
};

const ModelCard: React.FC<ModelCardProps> = ({ model, onSelect }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const detailsId = `details-${model.id}`;

  const getIcon = () => {
    if (model.id.includes('veo')) return <Video className="w-6 h-6 text-pink-400" />;
    if (model.id.includes('tts')) return <AudioLines className="w-6 h-6 text-red-400" />;
    if (model.id.includes('flash')) return <Zap className="w-6 h-6 text-yellow-400" />;
    if (model.id.includes('image')) return <ImageIcon className="w-6 h-6 text-purple-400" />;
    return <Brain className="w-6 h-6 text-blue-400" />;
  };

  const getCapabilityIcon = (capability: string) => {
    switch (capability) {
      case '快速推理': return <Zap className="w-3 h-3 text-yellow-400 mr-2" />;
      case '多模态': return <Layers className="w-3 h-3 text-blue-400 mr-2" />;
      case '高性价比': return <Coins className="w-3 h-3 text-green-400 mr-2" />;
      case '复杂推理': return <BrainCircuit className="w-3 h-3 text-purple-400 mr-2" />;
      case '编码': return <Code className="w-3 h-3 text-pink-400 mr-2" />;
      case '数学': return <Calculator className="w-3 h-3 text-orange-400 mr-2" />;
      case '数据提取': return <Database className="w-3 h-3 text-cyan-400 mr-2" />;
      case '图像生成': return <ImageIcon className="w-3 h-3 text-indigo-400 mr-2" />;
      case '图像编辑': return <Wand2 className="w-3 h-3 text-fuchsia-400 mr-2" />;
      case '语音生成': return <AudioLines className="w-3 h-3 text-red-400 mr-2" />;
      case '视频生成': return <Video className="w-3 h-3 text-pink-400 mr-2" />;
      default: return <Check className="w-3 h-3 text-slate-400 mr-2" />;
    }
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-blue-500/50 transition-all duration-300 flex flex-col h-full">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-slate-900 rounded-lg shadow-inner">
          {getIcon()}
        </div>
        <div>
          <h3 className="font-bold text-lg text-white">{model.name}</h3>
          <code className="text-xs text-slate-400 bg-slate-900 px-2 py-1 rounded">{model.id}</code>
        </div>
      </div>
      
      <p className="text-slate-300 text-sm mb-4">{model.description}</p>
      
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-controls={detailsId}
        className="flex items-center text-blue-400 text-sm hover:text-blue-300 transition-colors mb-4 focus:outline-none w-fit group"
      >
        {isExpanded ? (
            <>
                <span className="font-medium">收起详情</span>
                <ChevronUp className="w-4 h-4 ml-1 group-hover:-translate-y-0.5 transition-transform" />
            </>
        ) : (
            <>
                <span className="font-medium">显示更多详情</span>
                <ChevronDown className="w-4 h-4 ml-1 group-hover:translate-y-0.5 transition-transform" />
            </>
        )}
      </button>

      {isExpanded && (
        <div 
            id={detailsId}
            className="space-y-4 mb-6 bg-slate-900/30 p-4 rounded-lg border border-slate-700/50"
        >
           <div>
              <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">能力</h4>
              <div className="space-y-2">
                {model.capabilities.map((cap) => (
                  <div key={cap} className="group relative flex items-center text-xs text-slate-300 w-fit cursor-help">
                    {getCapabilityIcon(cap)}
                    <span className="border-b border-dotted border-slate-600 group-hover:border-blue-400 transition-colors">{cap}</span>
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-0 mb-2 w-48 p-3 bg-slate-950 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-[100] pointer-events-none transform origin-bottom scale-95 group-hover:scale-100">
                       {CAPABILITY_DESCRIPTIONS[cap] || '该模型具备此项关键能力。'}
                       {/* Arrow tip */}
                       <div className="absolute top-full left-4 -mt-px border-4 border-transparent border-t-slate-700"></div>
                    </div>
                  </div>
                ))}
              </div>
           </div>
           <div>
               <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2">技术参数</h4>
               <div className="flex items-center justify-between text-xs text-slate-300">
                   <span>最大输出 Tokens</span>
                   <span className="font-mono text-blue-300">{model.maxOutputTokens}</span>
               </div>
           </div>
        </div>
      )}
      
      <div className="flex-grow"></div>

      <button
        onClick={() => onSelect(model.id)}
        className="w-full py-2 bg-slate-700 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors border border-slate-600 hover:border-blue-500"
      >
        在实验台尝试
      </button>
    </div>
  );
};

export default ModelCard;