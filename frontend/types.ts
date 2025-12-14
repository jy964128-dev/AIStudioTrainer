export enum View {
  INTRODUCTION = 'INTRODUCTION',
  MODELS = 'MODELS',
  PLAYGROUND = 'PLAYGROUND',
  ASK_TRAINER = 'ASK_TRAINER',
  HISTORY = 'HISTORY',
  SETTINGS = 'SETTINGS'
}

export interface ModelConfig {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  maxOutputTokens: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface PlaygroundState {
  modelId: string;
  systemInstruction: string;
  prompt: string;
  temperature: number;
  response: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface PlaygroundHistory {
  id: string;
  title: string;
  modelId: string;
  systemInstruction: string;
  prompt: string;
  temperature: number;
  response: string | null;
  tokenUsage?: {
    input: number;
    output: number;
  };
  createdAt: number;
  updatedAt: number;
}

export interface ChatHistory {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type HistoryItem = PlaygroundHistory | ChatHistory;

export type HistoryType = 'playground' | 'chat';

export interface User {
  id: string;
  username: string;
  email?: string;
  createdAt: number;
  lastLoginAt: number;
}

export interface Session {
  userId: string;
  token: string;
  expiresAt: number;
}
