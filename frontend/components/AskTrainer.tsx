import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { createTrainerChat, sendMessageToTrainer } from '../services/geminiService';
import { HistoryService } from '../services/historyService';
import { ChatMessage, ChatHistory } from '../types';
import Button from './Button';
import { Send, Bot, User, Bookmark, Check } from 'lucide-react';

const AskTrainer: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "你好！我是你的 AI Studio 训练师。关于提示词、模型、参数或 Gemini API 的任何问题都可以问我！", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [savedHistoryId, setSavedHistoryId] = useState<string | null>(null);
  const chatRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat session
    try {
      chatRef.current = createTrainerChat();
    } catch (error: any) {
      console.error("Failed to create trainer chat:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: `初始化失败：${error.message || '无法创建聊天会话。请检查 API 密钥配置。'}`,
        timestamp: Date.now()
      }]);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const responseText = await sendMessageToTrainer(chatRef.current, userMsg.text);
      const botMsg: ChatMessage = { role: 'model', text: responseText, timestamp: Date.now() };
      const updatedMessages = [...messages, userMsg, botMsg];
      setMessages(updatedMessages);

      // 自动保存对话历史（每3条消息保存一次）
      if (updatedMessages.length >= 3 && updatedMessages.length % 3 === 0) {
        const title = updatedMessages[1]?.text.substring(0, 30) + (updatedMessages[1]?.text.length > 30 ? '...' : '') || '新对话';
        const history = HistoryService.saveChatHistory({
          title,
          messages: updatedMessages,
        });
        setSavedHistoryId(history.id);
      }
    } catch (error: any) {
      console.error("AskTrainer Error:", error);
      // 如果 sendMessageToTrainer 返回错误消息，也作为消息显示
      const errorMsg: ChatMessage = { 
        role: 'model', 
        text: error.message || "抱歉，我在回答时遇到了错误。请查看控制台获取详细信息。", 
        timestamp: Date.now() 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveHistory = () => {
    if (messages.length <= 1) return; // 只有欢迎消息时不保存
    
    const title = prompt('请输入对话标题（留空使用第一条用户消息）:') || 
                  (messages.find(m => m.role === 'user')?.text.substring(0, 30) || '新对话') + 
                  (messages.find(m => m.role === 'user')?.text.length > 30 ? '...' : '');
    
    const history = HistoryService.saveChatHistory({
      title,
      messages,
    });
    
    setSavedHistoryId(history.id);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto">
      <div className="flex-none p-6 pb-2 border-b border-slate-800">
         <div className="flex items-center justify-between">
           <div>
             <h2 className="text-2xl font-bold text-white flex items-center gap-3">
               <Bot className="text-green-400" />
               咨询训练师
             </h2>
             <p className="text-slate-400 mt-1">
               您掌握 Gemini 生态系统的个人指南。
             </p>
           </div>
           <Button
             variant="ghost"
             onClick={handleSaveHistory}
             disabled={messages.length <= 1}
             title="保存对话历史"
           >
             {savedHistoryId ? (
               <Check className="w-4 h-4 text-green-400" />
             ) : (
               <Bookmark className="w-4 h-4" />
             )}
           </Button>
         </div>
      </div>

      <div className="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-600' : 'bg-green-600'}`}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
              </div>
              <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'}`}>
                <div className="prose prose-invert prose-sm">
                  <ReactMarkdown>
                    {msg.text}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="flex gap-4 max-w-[80%]">
               <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                 <Bot className="w-5 h-5 text-white" />
               </div>
               <div className="p-4 bg-slate-800 rounded-2xl rounded-tl-none border border-slate-700">
                 <div className="flex space-x-2">
                   <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                   <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce delay-75"></div>
                   <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce delay-150"></div>
                 </div>
               </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex-none p-6 pt-2">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="如何使用系统指令？什么是温度？"
            className="w-full bg-slate-800 text-white rounded-xl pl-4 pr-14 py-4 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none border border-slate-700 placeholder-slate-500"
            rows={2}
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AskTrainer;