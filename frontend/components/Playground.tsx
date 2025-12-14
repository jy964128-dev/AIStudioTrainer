import React, { useState, useMemo, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { generateContent } from '../services/geminiService';
import { HistoryService } from '../services/historyService';
import { PlaygroundState, PlaygroundHistory } from '../types';
import { AVAILABLE_MODELS, INITIAL_SYSTEM_INSTRUCTION } from '../constants';
import Button from './Button';
import CodePreview from './CodePreview';
import { Play, RotateCcw, Settings, Terminal, MessageSquare, ChevronDown, Save, X, Trash2, Copy, Check, Image as ImageIcon, Video, Key, Bookmark } from 'lucide-react';

interface SystemTemplate {
  id: string;
  label: string;
  value: string;
  isCustom?: boolean;
}

// 根据模型 ID 获取推荐的系统指令模板
const getSystemTemplates = (modelId: string, customTemplates: SystemTemplate[] = []): SystemTemplate[] => {
  // Veo 和 Image 模型通常不使用系统指令
  if (modelId.includes('image') || modelId.includes('veo')) {
     return [];
  }

  const commonTemplates: SystemTemplate[] = [
    { id: 'default', label: '默认助手', value: INITIAL_SYSTEM_INSTRUCTION },
    { 
      id: 'product-cover', 
      label: '产品规划封面生成', 
      value: `你是一位资深的产品设计专家和文档排版大师。你的任务是根据用户输入的产品名称或简述，为一份《产品设计规划书》生成一个专业、美观的封面内容。

请包含以下要素，并使用优美的 Markdown 格式排版（可以使用分割线、加粗、Emoji 等元素增加设计感）：

1. **主标题**：基于产品名称，拟定一个响亮、专业的主标题。
2. **副标题**：一句话阐述产品的核心定位或解决的痛点。
3. **文档元数据**：
   - 版本号 (建议从 v1.0 开始)
   - 拟定日期 (使用当前日期)
   - 状态 (如：草案 / 评审中 / 已归档)
4. **核心价值主张 (Slogan)**：一句朗朗上口、打动人心的标语。
5. **执行摘要**：简要概括产品愿景、目标用户及核心功能亮点（150字以内）。

风格要求：高端、简洁、商务、结构清晰。` 
    },
  ];

  let modelSpecificTemplates: SystemTemplate[] = [];

  if (modelId.includes('pro')) {
    modelSpecificTemplates = [
      { id: 'pro-python', label: 'Python 编程专家', value: '你是一个专业的 Python 编程助手，擅长编写干净、高效且注释良好的代码。请优先使用现代 Python 特性，并解释你的代码逻辑。' },
      { id: 'pro-json', label: 'JSON 数据提取', value: '你是一个数据提取专家。请从用户提供的文本中提取关键信息，并严格仅输出有效的 JSON 格式数据。不要包含 markdown 代码块标记或任何解释性文字。' },
      { id: 'pro-logic', label: '逻辑推理大师', value: '你是一个逻辑推理专家。在回答复杂问题之前，请先一步步分解问题，列出你的思考过程（Chain of Thought），最后给出结论。' },
    ];
  }
  else if (modelId.includes('lite')) {
    modelSpecificTemplates = [
      { id: 'lite-classify', label: '文本分类器', value: '你是一个高效的文本分类助手。请阅读用户提供的文本，并将其归类为以下类别之一：[积极, 消极, 中性, 垃圾邮件, 紧急]。仅输出类别名称，不要输出其他内容。' },
      { id: 'lite-summary', label: '简单摘要', value: '请用一句话概括用户提供的文本内容，保持简洁明了。' },
    ];
  }
  else if (modelId.includes('tts')) {
    modelSpecificTemplates = [
      { id: 'tts-story', label: '故事讲述者', value: '将文本改写为引人入胜的故事风格，注重情感色彩和节奏感，适合朗读。' },
    ];
  }
  else {
    modelSpecificTemplates = [
      { id: 'flash-creative', label: '创意写作伙伴', value: '你是一个富有想象力的创意写作伙伴，擅长构建引人入胜的故事。' },
      { id: 'flash-translate', label: '翻译助手', value: '你是一个精通中英文的翻译专家。请将用户输入的文本翻译成流畅、地道的目标语言。' },
    ];
  }

  return [...customTemplates, ...commonTemplates, ...modelSpecificTemplates];
};

interface PlaygroundProps {
  onLoadHistory?: (history: PlaygroundHistory) => void;
}

const Playground: React.FC<PlaygroundProps> = ({ onLoadHistory }) => {
  const [state, setState] = useState<PlaygroundState>({
    modelId: AVAILABLE_MODELS[0].id,
    systemInstruction: INITIAL_SYSTEM_INSTRUCTION,
    prompt: '',
    temperature: 1,
    response: null,
    isLoading: false,
    error: null,
  });

  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  
  // Custom Templates State
  const [customTemplates, setCustomTemplates] = useState<SystemTemplate[]>(() => {
    try {
      const saved = localStorage.getItem('gemini_custom_templates');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
            return parsed.map((t: any) => ({
              ...t,
              id: t.id || `legacy-${Math.random().toString(36).substr(2, 9)}`
            }));
        }
      }
      return [];
    } catch (e) {
      return [];
    }
  });
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [isResponseCopied, setIsResponseCopied] = useState(false);
  const [isSavingHistory, setIsSavingHistory] = useState(false);
  const [savedHistoryId, setSavedHistoryId] = useState<string | null>(null);

  // Persist custom templates
  useEffect(() => {
    localStorage.setItem('gemini_custom_templates', JSON.stringify(customTemplates));
  }, [customTemplates]);

  const [tokenUsage, setTokenUsage] = useState([
    { name: '输入', value: 0, color: '#60a5fa' },
    { name: '输出', value: 0, color: '#34d399' }
  ]);

  const isImageModel = state.modelId.includes('image');
  const isVideoModel = state.modelId.includes('veo');
  const isMediaModel = isImageModel || isVideoModel;

  const currentTemplates = useMemo(() => 
    getSystemTemplates(state.modelId, customTemplates), 
    [state.modelId, customTemplates]
  );

  const activeCustomTemplate = useMemo(() => {
    return customTemplates.find(t => t.value === state.systemInstruction);
  }, [customTemplates, state.systemInstruction]);

  const handleRun = async () => {
    if (!state.prompt.trim()) return;

    // Veo Specific Check
    if (isVideoModel) {
      try {
        const hasKey = await (window as any).aistudio?.hasSelectedApiKey();
        if (!hasKey) {
           await (window as any).aistudio?.openSelectKey();
           // Re-check just in case, but assume flow proceeds or user clicks again
           // For better UX, we can just return and let user click again or proceed if the prompt allows.
           // However, instructions say "Create a new GoogleGenAI instance...".
           // Let's assume user selected it.
        }
      } catch (e) {
        console.warn("API Key check failed, proceeding anyway...", e);
      }
    }

    setState(prev => ({ ...prev, isLoading: true, error: null, response: null }));
    
    const inputTokens = state.prompt.length / 4; 
    
    try {
      const result = await generateContent(
        state.modelId,
        state.prompt,
        state.systemInstruction,
        state.temperature
      );
      
      let outputTokens = 0;
      if (isImageModel) {
        outputTokens = 1000;
      } else if (isVideoModel) {
        outputTokens = 5000; // Expensive
      } else {
        outputTokens = result.length / 4;
      }
      
      setTokenUsage([
        { name: '输入', value: Math.ceil(inputTokens), color: '#60a5fa' },
        { name: '输出', value: Math.ceil(outputTokens), color: '#34d399' }
      ]);

      setState(prev => ({ ...prev, response: result, isLoading: false }));

      // 自动保存历史记录（如果有响应）
      if (result) {
        const title = state.prompt.substring(0, 30) + (state.prompt.length > 30 ? '...' : '');
        const history = HistoryService.savePlaygroundHistory({
          title,
          modelId: state.modelId,
          systemInstruction: state.systemInstruction,
          prompt: state.prompt,
          temperature: state.temperature,
          response: result,
          tokenUsage: {
            input: Math.ceil(inputTokens),
            output: Math.ceil(outputTokens),
          },
        });
        setSavedHistoryId(history.id);
      }
    } catch (err: any) {
      if (err.message && err.message.includes("Requested entity was not found")) {
         // Handle Veo key race condition/reset
         try {
            await (window as any).aistudio?.openSelectKey();
            setState(prev => ({ ...prev, error: "请选择付费项目的 API 密钥，然后重试。", isLoading: false }));
         } catch(e) {
            setState(prev => ({ ...prev, error: err.message, isLoading: false }));
         }
      } else {
         setState(prev => ({ ...prev, error: err.message, isLoading: false }));
      }
    }
  };

  const handleReset = () => {
    setState({
      modelId: AVAILABLE_MODELS[0].id,
      systemInstruction: INITIAL_SYSTEM_INSTRUCTION,
      prompt: '',
      temperature: 1,
      response: null,
      isLoading: false,
      error: null,
    });
    setTokenUsage([
      { name: '输入', value: 0, color: '#60a5fa' },
      { name: '输出', value: 0, color: '#34d399' }
    ]);
  };

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value) {
      setState(prev => ({ ...prev, systemInstruction: value }));
    }
  };

  const handleSaveTemplate = () => {
    if (!newTemplateName.trim() || !state.systemInstruction.trim()) return;
    
    const newTemplate: SystemTemplate = {
      id: Date.now().toString(),
      label: newTemplateName.trim(),
      value: state.systemInstruction,
      isCustom: true
    };
    
    setCustomTemplates(prev => [newTemplate, ...prev]);
    setIsSavingTemplate(false);
    setNewTemplateName('');
  };

  const handleDeleteTemplate = (e: React.MouseEvent, templateId: string) => {
    e.preventDefault(); 
    e.stopPropagation();
    if (confirm(`确定要删除此模板吗？`)) {
      setCustomTemplates(prev => prev.filter(t => t.id !== templateId));
    }
  };

  const handleCopyResponse = () => {
    if (state.response) {
      navigator.clipboard.writeText(state.response);
      setIsResponseCopied(true);
      setTimeout(() => setIsResponseCopied(false), 2000);
    }
  };

  const handleSaveHistory = () => {
    if (!state.prompt.trim()) return;
    
    setIsSavingHistory(true);
    const title = prompt('请输入历史记录标题（留空使用提示词前30字符）:') || 
                  state.prompt.substring(0, 30) + (state.prompt.length > 30 ? '...' : '');
    
    const history = HistoryService.savePlaygroundHistory({
      title,
      modelId: state.modelId,
      systemInstruction: state.systemInstruction,
      prompt: state.prompt,
      temperature: state.temperature,
      response: state.response,
      tokenUsage: tokenUsage.length > 0 ? {
        input: tokenUsage[0].value,
        output: tokenUsage[1].value,
      } : undefined,
    });
    
    setSavedHistoryId(history.id);
    setIsSavingHistory(false);
  };

  const handleLoadHistory = (history: PlaygroundHistory) => {
    setState({
      modelId: history.modelId,
      systemInstruction: history.systemInstruction,
      prompt: history.prompt,
      temperature: history.temperature,
      response: history.response,
      isLoading: false,
      error: null,
    });
    if (history.tokenUsage) {
      setTokenUsage([
        { name: '输入', value: history.tokenUsage.input, color: '#60a5fa' },
        { name: '输出', value: history.tokenUsage.output, color: '#34d399' }
      ]);
    }
    setSavedHistoryId(history.id);
    onLoadHistory?.(history);
  };

  const handleOpenKeyDialog = async () => {
      await (window as any).aistudio?.openSelectKey();
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col md:flex-row gap-6 p-6 overflow-hidden">
      
      {/* Left Panel: Configuration */}
      <div className="w-full md:w-1/3 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
        
        {/* Model Selection */}
        <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 mb-4 text-slate-300 font-semibold">
            <Settings className="w-5 h-5" />
            <h3>配置</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-2">模型</label>
              <select 
                value={state.modelId}
                onChange={(e) => setState({ ...state, modelId: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {AVAILABLE_MODELS.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            
            {/* Show API Key button for Veo */}
            {isVideoModel && (
                <div className="p-3 bg-pink-900/20 border border-pink-500/30 rounded-lg">
                    <div className="flex items-start gap-2 mb-2">
                        <Key className="w-4 h-4 text-pink-400 mt-0.5" />
                        <p className="text-xs text-pink-200">Veo 模型需要选择付费项目的 API 密钥。</p>
                    </div>
                    <button 
                        onClick={handleOpenKeyDialog}
                        className="w-full py-1.5 bg-pink-600 hover:bg-pink-500 text-white text-xs rounded transition-colors"
                    >
                        选择/更改 API 密钥
                    </button>
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="block text-center text-[10px] text-pink-300/60 mt-2 hover:text-pink-300">
                        查看计费文档
                    </a>
                </div>
            )}

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs uppercase tracking-wider text-slate-500">温度 (Temperature)</label>
                <span className="text-xs text-blue-400 font-mono">{state.temperature}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="2" 
                step="0.1" 
                value={state.temperature}
                onChange={(e) => setState({ ...state, temperature: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* System Instructions / Media Mode Info */}
        {!isMediaModel ? (
          <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 flex-grow relative">
             <div className="flex items-center justify-between mb-4 min-h-[32px]">
              <div className="flex items-center gap-2 text-slate-300 font-semibold">
                <Terminal className="w-5 h-5" />
                <h3>系统指令</h3>
              </div>
              {/* ... Template controls (simplified for brevity, keeping existing logic) ... */}
               <div className="flex items-center gap-2">
                   {activeCustomTemplate && (
                     <button onClick={(e) => handleDeleteTemplate(e, activeCustomTemplate.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition-colors"><Trash2 className="w-4 h-4" /></button>
                   )}
                   <button onClick={() => setIsSavingTemplate(true)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded transition-colors"><Save className="w-4 h-4" /></button>
                   <div className="relative group">
                      <select onChange={handleTemplateChange} value="" className="appearance-none bg-slate-800 text-xs text-slate-300 border border-slate-700 rounded-lg pl-3 pr-8 py-1.5 outline-none focus:border-blue-500 cursor-pointer hover:bg-slate-700 transition-colors max-w-[140px]">
                        <option value="" disabled>加载预设...</option>
                        {currentTemplates.map((t) => (
                          <option key={t.id} value={t.value}>{t.isCustom ? `★ ${t.label}` : t.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                   </div>
                </div>
            </div>
             {isSavingTemplate && (
                 <div className="flex items-center gap-2 mb-2">
                   <input autoFocus type="text" value={newTemplateName} onChange={(e) => setNewTemplateName(e.target.value)} placeholder="输入模板名称..." className="flex-1 bg-slate-800 text-xs border border-blue-500 rounded px-2 py-1 outline-none text-white" onKeyDown={(e) => e.key === 'Enter' && handleSaveTemplate()} />
                   <button onClick={handleSaveTemplate} disabled={!newTemplateName.trim()} className="text-green-400"><CheckIcon /></button>
                   <button onClick={() => setIsSavingTemplate(false)} className="text-slate-400"><X className="w-4 h-4" /></button>
                 </div>
             )}
            <textarea
              value={state.systemInstruction}
              onChange={(e) => setState({ ...state, systemInstruction: e.target.value })}
              className="w-full h-40 bg-slate-800 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 font-mono focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="定义模型的角色和规则..."
            />
          </div>
        ) : (
          <div className={`bg-gradient-to-br p-6 rounded-xl border flex flex-col items-center justify-center text-center flex-grow ${isVideoModel ? 'from-pink-900/20 to-rose-900/20 border-pink-500/30' : 'from-indigo-900/20 to-purple-900/20 border-indigo-500/30'}`}>
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${isVideoModel ? 'bg-pink-500/20' : 'bg-indigo-500/20'}`}>
              {isVideoModel ? <Video className="w-6 h-6 text-pink-400" /> : <ImageIcon className="w-6 h-6 text-indigo-400" />}
            </div>
            <h3 className={`text-lg font-bold mb-2 ${isVideoModel ? 'text-pink-200' : 'text-indigo-200'}`}>{isVideoModel ? '视频生成模式' : '图像生成模式'}</h3>
            <p className={`text-sm max-w-xs ${isVideoModel ? 'text-pink-300/80' : 'text-indigo-300/80'}`}>
              {isVideoModel 
                ? 'Veo 模型可生成高质量视频。请注意，视频生成可能需要几分钟时间。' 
                : '您已选择图像生成模型。请在提示词框中描述图像。'}
            </p>
          </div>
        )}

        {/* Token Stats */}
        <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800 h-64">
           <label className="block text-xs uppercase tracking-wider text-slate-500 mb-4">预估 Token 使用量</label>
           <ResponsiveContainer width="100%" height="100%">
             <BarChart data={tokenUsage} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{fontSize: 12}} width={50} />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {tokenUsage.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                </Bar>
             </BarChart>
           </ResponsiveContainer>
        </div>

      </div>

      {/* Right Panel: Prompt & Output */}
      <div className="w-full md:w-2/3 flex flex-col gap-4">
        
        {/* Prompt Input */}
        <div className="flex-none bg-slate-900/50 p-5 rounded-xl border border-slate-800 flex flex-col">
           <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-slate-300 font-semibold">
                <MessageSquare className="w-5 h-5" />
                <h3>{isVideoModel ? '视频描述' : (isImageModel ? '图像描述' : '提示词')}</h3>
              </div>
              <div className="flex gap-2">
                 <Button 
                   variant="ghost" 
                   onClick={handleSaveHistory} 
                   title="保存到历史记录"
                   disabled={!state.prompt.trim() || isSavingHistory}
                 >
                    {savedHistoryId ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                 </Button>
                 <Button variant="ghost" onClick={handleReset} title="重置">
                    <RotateCcw className="w-4 h-4" />
                 </Button>
                 <Button onClick={handleRun} isLoading={state.isLoading} icon={<Play className="w-4 h-4" />}>
                    {isVideoModel ? '生成视频' : (isImageModel ? '生成图像' : '运行')}
                 </Button>
              </div>
           </div>
           <textarea
            value={state.prompt}
            onChange={(e) => setState({ ...state, prompt: e.target.value })}
            className="w-full h-32 bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none font-medium placeholder-slate-500"
            placeholder={isVideoModel ? "描述视频内容（例如：一只在霓虹灯下奔跑的赛博朋克猫）..." : (isImageModel ? "描述图像内容..." : "输入提示词...")}
          />
          <div className="flex justify-between items-center mt-3">
             <div>
                {isImageModel && (
                  <Button onClick={handleRun} isLoading={state.isLoading} icon={<ImageIcon className="w-4 h-4" />} className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20">生成图像</Button>
                )}
                {isVideoModel && (
                  <Button onClick={handleRun} isLoading={state.isLoading} icon={<Video className="w-4 h-4" />} className="bg-pink-600 hover:bg-pink-500 text-white shadow-lg shadow-pink-900/20">生成视频</Button>
                )}
             </div>
            <span className="text-xs text-slate-500 font-mono">
              {state.prompt.length} 字符
            </span>
          </div>
        </div>

        {/* Output / Code Tabs */}
        <div className="flex-grow flex flex-col min-h-0 bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
           <div className="flex border-b border-slate-800">
             <button onClick={() => setActiveTab('preview')} className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'preview' ? 'bg-slate-800 text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}>
               {isMediaModel ? '媒体预览' : '响应预览'}
             </button>
             <button onClick={() => setActiveTab('code')} className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'code' ? 'bg-slate-800 text-white border-b-2 border-blue-500' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}>
               获取代码
             </button>
           </div>

           <div className="flex-grow overflow-auto p-6 relative custom-scrollbar">
             {activeTab === 'preview' ? (
               state.error ? (
                 <div className="p-4 bg-red-900/20 border border-red-800 text-red-200 rounded-lg">
                   <strong>错误:</strong> {state.error}
                 </div>
               ) : state.response ? (
                 <div className="relative group h-full">
                    {!isVideoModel && (
                        <button onClick={handleCopyResponse} className="absolute top-0 right-0 p-1.5 text-slate-400 hover:text-white bg-slate-800 border border-slate-700 rounded-lg opacity-0 group-hover:opacity-100 transition-all focus:opacity-100 z-10" title="复制响应">
                          {isResponseCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                    )}
                   {isVideoModel ? (
                       <div className="flex flex-col items-center justify-center h-full">
                           <video 
                             controls 
                             className="max-h-[400px] w-full max-w-2xl rounded-lg border border-slate-700 bg-black shadow-2xl"
                             src={state.response} 
                           />
                           <p className="mt-4 text-xs text-slate-500">生成的视频链接有效期有限。</p>
                       </div>
                   ) : (
                       <div className="prose prose-invert max-w-none pt-2 h-full">
                         <ReactMarkdown components={{
                            img: ({node, ...props}) => (
                                <div className="flex justify-center bg-slate-950/50 rounded-lg border border-slate-800 p-2">
                                    <img {...props} className="max-h-[400px] object-contain rounded" alt="Generated content" />
                                </div>
                            )
                        }}>
                            {state.response}
                        </ReactMarkdown>
                       </div>
                   )}
                 </div>
               ) : (
                 <div className="h-full flex items-center justify-center text-slate-500 flex-col gap-4">
                    <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center">
                       {isVideoModel ? <Video className="w-6 h-6 ml-1 opacity-50" /> : (isImageModel ? <ImageIcon className="w-6 h-6 ml-1 opacity-50" /> : <Play className="w-6 h-6 ml-1 opacity-50" />)}
                    </div>
                    <p>{isVideoModel ? '运行生成视频（可能需要几分钟）。' : (isImageModel ? '运行生成图像。' : '运行提示词以查看 Gemini 生成的输出。')}</p>
                 </div>
               )
             ) : (
               <CodePreview state={state} />
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);

export default Playground;