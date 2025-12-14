/**
 * 历史记录查看组件
 */

import React, { useState, useMemo, useEffect } from 'react';
import { HistoryService } from '../services/historyService';
import { PlaygroundHistory, ChatHistory, HistoryItem, HistoryType, View } from '../types';
import { AVAILABLE_MODELS } from '../constants';
import { Clock, Trash2, Play, MessageSquare, Code, Search, Filter, X, Copy, Check } from 'lucide-react';
import Button from './Button';

interface HistoryProps {
  onRestorePlayground?: (history: PlaygroundHistory) => void;
  onRestoreChat?: (history: ChatHistory) => void;
  onChangeView?: (view: View) => void;
}

const History: React.FC<HistoryProps> = ({ onRestorePlayground, onRestoreChat, onChangeView }) => {
  const [histories, setHistories] = useState<HistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<HistoryType | 'all'>('all');
  const [selectedHistory, setSelectedHistory] = useState<HistoryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadHistories();
  }, []);

  const loadHistories = () => {
    const all = HistoryService.getAllHistories();
    setHistories(all);
  };

  const filteredHistories = useMemo(() => {
    let filtered = histories;

    // 按类型筛选
    if (filterType !== 'all') {
      filtered = filtered.filter(item => {
        if (filterType === 'playground') {
          return 'prompt' in item;
        } else {
          return 'messages' in item;
        }
      });
    }

    // 搜索
    if (searchQuery.trim()) {
      filtered = HistoryService.searchHistories(searchQuery, filterType === 'all' ? undefined : filterType);
    }

    return filtered;
  }, [histories, searchQuery, filterType]);

  const handleDelete = (id: string, type: HistoryType) => {
    if (confirm('确定要删除这条历史记录吗？')) {
      if (type === 'playground') {
        HistoryService.deletePlaygroundHistory(id);
      } else {
        HistoryService.deleteChatHistory(id);
      }
      loadHistories();
      if (selectedHistory?.id === id) {
        setSelectedHistory(null);
      }
    }
  };

  const handleRestore = (history: HistoryItem) => {
    if ('prompt' in history) {
      onRestorePlayground?.(history as PlaygroundHistory);
      onChangeView?.(View.PLAYGROUND);
    } else {
      onRestoreChat?.(history as ChatHistory);
      onChangeView?.(View.ASK_TRAINER);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days} 天前`;
    } else {
      return date.toLocaleDateString('zh-CN');
    }
  };

  const getModelName = (modelId: string) => {
    const model = AVAILABLE_MODELS.find(m => m.id === modelId);
    return model?.name || modelId;
  };

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Clock className="w-8 h-8 text-blue-400" />
          历史记录
        </h2>
        <p className="text-slate-400">查看和管理您的提示词实验和对话历史</p>
      </div>

      {/* 搜索和筛选 */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索历史记录..."
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filterType === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            全部
          </button>
          <button
            onClick={() => setFilterType('playground')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              filterType === 'playground'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Code className="w-4 h-4" />
            实验
          </button>
          <button
            onClick={() => setFilterType('chat')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              filterType === 'chat'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            对话
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 历史记录列表 */}
        <div className="lg:col-span-1 space-y-3">
          <div className="text-sm text-slate-400 mb-2">
            共 {filteredHistories.length} 条记录
          </div>
          <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
            {filteredHistories.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>暂无历史记录</p>
              </div>
            ) : (
              filteredHistories.map((history) => {
                const isPlayground = 'prompt' in history;
                const preview = isPlayground
                  ? (history as PlaygroundHistory).prompt.substring(0, 50)
                  : (history as ChatHistory).messages[0]?.text.substring(0, 50) || '';

                return (
                  <div
                    key={history.id}
                    onClick={() => setSelectedHistory(history)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      selectedHistory?.id === history.id
                        ? 'bg-blue-600/10 border-blue-500/50'
                        : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        {isPlayground ? (
                          <Code className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        ) : (
                          <MessageSquare className="w-4 h-4 text-green-400 flex-shrink-0" />
                        )}
                        <span className="font-medium text-white truncate">{history.title}</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(history.id, isPlayground ? 'playground' : 'chat');
                        }}
                        className="text-slate-400 hover:text-red-400 transition-colors flex-shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 truncate mb-2">{preview}...</p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{formatDate(history.updatedAt)}</span>
                      {isPlayground && (
                        <span className="text-blue-400">
                          {getModelName((history as PlaygroundHistory).modelId)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 详情面板 */}
        <div className="lg:col-span-2">
          {selectedHistory ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{selectedHistory.title}</h3>
                  <p className="text-sm text-slate-400">
                    {formatDate(selectedHistory.createdAt)} 创建
                    {selectedHistory.updatedAt !== selectedHistory.createdAt && (
                      <> · {formatDate(selectedHistory.updatedAt)} 更新</>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleRestore(selectedHistory)}
                    icon={<Play className="w-4 h-4" />}
                  >
                    恢复
                  </Button>
                </div>
              </div>

              {('prompt' in selectedHistory) ? (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-semibold text-slate-300">模型</label>
                      <span className="text-sm text-blue-400">
                        {getModelName((selectedHistory as PlaygroundHistory).modelId)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-semibold text-slate-300">系统指令</label>
                      <button
                        onClick={() => handleCopy((selectedHistory as PlaygroundHistory).systemInstruction, selectedHistory.id + '_sys')}
                        className="text-slate-400 hover:text-white"
                      >
                        {copiedId === selectedHistory.id + '_sys' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <div className="bg-slate-950 rounded-lg p-3 text-sm text-slate-300 font-mono max-h-32 overflow-y-auto">
                      {(selectedHistory as PlaygroundHistory).systemInstruction}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-semibold text-slate-300">提示词</label>
                      <button
                        onClick={() => handleCopy((selectedHistory as PlaygroundHistory).prompt, selectedHistory.id + '_prompt')}
                        className="text-slate-400 hover:text-white"
                      >
                        {copiedId === selectedHistory.id + '_prompt' ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <div className="bg-slate-950 rounded-lg p-3 text-sm text-slate-300 font-mono max-h-40 overflow-y-auto">
                      {(selectedHistory as PlaygroundHistory).prompt}
                    </div>
                  </div>
                  {(selectedHistory as PlaygroundHistory).response && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-semibold text-slate-300">响应</label>
                        <button
                          onClick={() => handleCopy((selectedHistory as PlaygroundHistory).response || '', selectedHistory.id + '_response')}
                          className="text-slate-400 hover:text-white"
                        >
                          {copiedId === selectedHistory.id + '_response' ? (
                            <Check className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <div className="bg-slate-950 rounded-lg p-3 text-sm text-slate-300 max-h-64 overflow-y-auto">
                        {(selectedHistory as PlaygroundHistory).response}
                      </div>
                    </div>
                  )}
                  {(selectedHistory as PlaygroundHistory).tokenUsage && (
                    <div className="flex gap-4 text-sm">
                      <div>
                        <span className="text-slate-400">输入 Tokens: </span>
                        <span className="text-blue-400">{(selectedHistory as PlaygroundHistory).tokenUsage?.input}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">输出 Tokens: </span>
                        <span className="text-green-400">{(selectedHistory as PlaygroundHistory).tokenUsage?.output}</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-slate-300 mb-2 block">对话内容</label>
                    <div className="bg-slate-950 rounded-lg p-4 max-h-96 overflow-y-auto space-y-4">
                      {(selectedHistory as ChatHistory).messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[80%] p-3 rounded-lg ${
                              msg.role === 'user'
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-800 text-slate-200'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-12 text-center">
              <Clock className="w-16 h-16 mx-auto mb-4 text-slate-600" />
              <p className="text-slate-400">选择一条历史记录查看详情</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;


