import React from 'react';
import { View } from '../types';
import { Box, MessageSquare, Code } from 'lucide-react';

interface IntroductionProps {
  onChangeView: (view: View) => void;
}

const Introduction: React.FC<IntroductionProps> = ({ onChangeView }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-fade-in pb-20">
      <div className="text-center space-y-6 pt-10">
        <div className="inline-flex items-center justify-center mb-4">
          <div className="w-32 h-32 rounded-2xl overflow-hidden shadow-2xl bg-slate-900/50 border border-slate-800/50 flex items-center justify-center">
            <img 
              src="/logo.png" 
              alt="AI Studio Trainer Logo" 
              className="w-full h-full object-contain"
              onError={(e) => {
                // Fallback to Rocket icon if image fails to load
                const target = e.currentTarget;
                target.style.display = 'none';
                const parent = target.parentElement;
                if (parent) {
                  parent.className = "inline-flex items-center justify-center p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-2xl mb-4";
                  parent.innerHTML = '<svg class="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>';
                }
              }}
            />
          </div>
        </div>
        <h1 className="text-5xl font-extrabold tracking-tight text-white">
          精通 <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Google AI Studio</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          您的 Gemini API 交互式训练师。了解模型，尝试提示词，并生成生产级代码。
        </p>
        <div className="flex justify-center gap-4">
          <button 
            onClick={() => onChangeView(View.PLAYGROUND)}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-semibold transition-all shadow-lg hover:shadow-blue-500/25"
          >
            开始实验
          </button>
          <button 
            onClick={() => onChangeView(View.ASK_TRAINER)}
            className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-semibold transition-all border border-slate-700"
          >
            咨询训练师
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-900 transition-all cursor-pointer group" onClick={() => onChangeView(View.MODELS)}>
          <Box className="w-8 h-8 text-blue-400 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">了解模型</h3>
          <p className="text-slate-400">了解 Flash、Pro 和其他 Gemini 模型之间的差异，以便为工作选择合适的工具。</p>
        </div>

        <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-900 transition-all cursor-pointer group" onClick={() => onChangeView(View.PLAYGROUND)}>
          <Code className="w-8 h-8 text-purple-400 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">提示词工程</h3>
          <p className="text-slate-400">了解系统指令、温度和少样本提示如何大幅改善结果。</p>
        </div>

        <div className="p-6 bg-slate-900/50 border border-slate-800 rounded-2xl hover:bg-slate-900 transition-all cursor-pointer group" onClick={() => onChangeView(View.ASK_TRAINER)}>
          <MessageSquare className="w-8 h-8 text-green-400 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-white mb-2">交互式帮助</h3>
          <p className="text-slate-400">遇到困难？与专门针对 Gemini API 文档和最佳实践进行过训练的 AI 训练师聊天。</p>
        </div>
      </div>

      <div className="p-8 bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl border border-slate-700/50">
        <h2 className="text-2xl font-bold text-white mb-4">为什么选择 Google AI Studio？</h2>
        <ul className="space-y-3 text-slate-300">
          <li className="flex items-start">
            <span className="mr-3 text-blue-500">•</span>
            <span><strong>快速原型设计：</strong> 无需编写样板代码即可快速测试想法。</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3 text-blue-500">•</span>
            <span><strong>多模态能力：</strong> 无缝处理文本、图像和视频。</span>
          </li>
          <li className="flex items-start">
            <span className="mr-3 text-blue-500">•</span>
            <span><strong>企业级规模：</strong> 利用 Google 强大的基础设施从原型过渡到生产。</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Introduction;