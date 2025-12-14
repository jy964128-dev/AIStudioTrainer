import React, { useState, useEffect } from 'react';
import Introduction from './components/Introduction';
import ModelCard from './components/ModelCard';
import Playground from './components/Playground';
import AskTrainer from './components/AskTrainer';
import History from './components/History';
import Settings from './components/Settings';
import Login from './components/Login';
import Register from './components/Register';
import { View } from './types';
import { AVAILABLE_MODELS } from './constants';
import { useAppContext } from './contexts/AppContext';
import { AuthService } from './services/authService';
import { LayoutDashboard, BookOpen, PlayCircle, MessageCircle, Menu, X, Clock, Settings as SettingsIcon, LogOut, User } from 'lucide-react';

const App: React.FC = () => {
  const { user, isAuthenticated, logout } = useAppContext();
  const [currentView, setCurrentView] = useState<View>(View.INTRODUCTION);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const navigate = (view: View) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
  };

  const navItems = [
    { id: View.INTRODUCTION, label: '概览', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: View.MODELS, label: '模型', icon: <BookOpen className="w-5 h-5" /> },
    { id: View.PLAYGROUND, label: '提示词实验台', icon: <PlayCircle className="w-5 h-5" /> },
    { id: View.ASK_TRAINER, label: '咨询训练师', icon: <MessageCircle className="w-5 h-5" /> },
    { id: View.HISTORY, label: '历史记录', icon: <Clock className="w-5 h-5" /> },
    { id: View.SETTINGS, label: '设置', icon: <SettingsIcon className="w-5 h-5" /> },
  ];

  const [playgroundHistory, setPlaygroundHistory] = useState<any>(null);
  const [chatHistory, setChatHistory] = useState<any>(null);

  const renderContent = () => {
    switch (currentView) {
      case View.INTRODUCTION:
        return <Introduction onChangeView={navigate} />;
      case View.MODELS:
        return (
          <div className="p-8 max-w-6xl mx-auto">
             <div className="mb-8">
               <h2 className="text-3xl font-bold text-white mb-2">Gemini 模型</h2>
               <p className="text-slate-400">为您的任务选择合适的模型。Flash 用于速度，Pro 用于智能。</p>
             </div>
             <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {AVAILABLE_MODELS.map(model => (
                  <ModelCard 
                    key={model.id} 
                    model={model} 
                    onSelect={() => navigate(View.PLAYGROUND)} 
                  />
                ))}
             </div>
          </div>
        );
      case View.PLAYGROUND:
        return <Playground onLoadHistory={setPlaygroundHistory} />;
      case View.ASK_TRAINER:
        return <AskTrainer />;
      case View.HISTORY:
        return (
          <History
            onRestorePlayground={(history) => {
              setPlaygroundHistory(history);
              navigate(View.PLAYGROUND);
            }}
            onRestoreChat={(history) => {
              setChatHistory(history);
              navigate(View.ASK_TRAINER);
            }}
            onChangeView={navigate}
          />
        );
      case View.SETTINGS:
        return <Settings />;
      default:
        return <Introduction onChangeView={navigate} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed md:relative z-50 w-64 h-full bg-slate-900 border-r border-slate-800 transform transition-transform duration-300 ease-in-out ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
           <div className="flex items-center gap-2 font-bold text-xl text-white">
             {/* Logo Image with Fallback */}
             <div className="w-8 h-8 rounded-lg overflow-hidden bg-slate-800 flex-shrink-0 flex items-center justify-center">
               <img 
                 src="/logo.png" 
                 alt="Trainer Logo" 
                 className="w-full h-full object-contain"
                 onError={(e) => {
                   // Fallback to original CSS logo if image fails to load
                   const target = e.currentTarget;
                   target.style.display = 'none';
                   const parent = target.parentElement;
                   if (parent) {
                     parent.className = "w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-xs text-white";
                     parent.innerText = 'AI';
                   }
                 }}
               />
             </div>
             <span>Trainer</span>
           </div>
           <button className="md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
             <X className="w-6 h-6 text-slate-400" />
           </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                currentView === item.id 
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          
          {/* 用户信息和登出 */}
          <div className="pt-4 mt-4 border-t border-slate-800">
            <div className="px-4 py-2 mb-2">
              <div className="flex items-center gap-2 text-slate-300">
                <User className="w-4 h-4" />
                <span className="text-xs truncate">{user?.username}</span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              登出
            </button>
          </div>
        </nav>

        <div className="absolute bottom-0 left-0 w-full p-6 border-t border-slate-800">
           <div className="text-xs text-slate-500">
             <p>Powered by Gemini API</p>
             <p className="mt-1 opacity-50">v1.0.0</p>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
        {/* Mobile Header */}
        <div className="md:hidden p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
           <span className="font-semibold text-white">
             {navItems.find(i => i.id === currentView)?.label}
           </span>
           <button onClick={() => setIsMobileMenuOpen(true)}>
             <Menu className="w-6 h-6 text-slate-300" />
           </button>
        </div>

        <div className="flex-1 overflow-auto custom-scrollbar relative">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;