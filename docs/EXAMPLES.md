# 代码示例

本文档提供项目中常见功能的代码示例。

## 目录

- [使用自定义 Hooks](#使用自定义-hooks)
- [错误处理](#错误处理)
- [API 调用](#api-调用)
- [状态管理](#状态管理)
- [表单处理](#表单处理)

## 使用自定义 Hooks

### 使用 useLocalStorage 优化 Playground

```typescript
// 原来的代码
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

useEffect(() => {
  localStorage.setItem('gemini_custom_templates', JSON.stringify(customTemplates));
}, [customTemplates]);

// 优化后的代码
import { useLocalStorage } from '../hooks';

const [customTemplates, setCustomTemplates] = useLocalStorage<SystemTemplate[]>(
  'gemini_custom_templates',
  []
);
```

### 使用 useDebounce 优化搜索

```typescript
import { useState, useEffect } from 'react';
import { useDebounce } from '../hooks';

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  useEffect(() => {
    if (debouncedSearchTerm) {
      // 只在用户停止输入 500ms 后执行搜索
      performSearch(debouncedSearchTerm);
    }
  }, [debouncedSearchTerm]);
  
  return (
    <input
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      placeholder="搜索..."
    />
  );
}
```

## 错误处理

### 在组件中使用错误处理

```typescript
import { ErrorHandler, ErrorType } from '../utils/errorHandler';
import { useAppContext } from '../contexts/AppContext';

function MyComponent() {
  const { setError, clearError } = useAppContext();
  
  const handleAction = async () => {
    try {
      // 执行操作
      await someAsyncOperation();
    } catch (error: any) {
      const appError = ErrorHandler.handleApiError(error);
      const message = ErrorHandler.getUserFriendlyMessage(appError);
      setError(message);
      ErrorHandler.logError(appError);
    }
  };
  
  return (
    <div>
      <button onClick={handleAction}>执行操作</button>
      <button onClick={clearError}>清除错误</button>
    </div>
  );
}
```

### 使用 ErrorBoundary

```typescript
import { ErrorBoundary } from '../components/ErrorBoundary';
import { AppProvider } from '../contexts/AppContext';

function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        {/* 你的应用组件 */}
      </AppProvider>
    </ErrorBoundary>
  );
}
```

## API 调用

### 使用 useApi Hook

```typescript
import { useApi } from '../hooks';
import { generateContent } from '../services/geminiService';

function PlaygroundComponent() {
  const { data, loading, error, execute, reset } = useApi(generateContent, {
    onSuccess: (result) => {
      console.log('生成成功:', result);
    },
    onError: (error) => {
      console.error('生成失败:', error);
    },
  });
  
  const handleGenerate = async () => {
    try {
      await execute({
        modelId: 'gemini-2.5-flash',
        prompt: 'Hello, world!',
        systemInstruction: 'You are helpful',
        temperature: 1.0,
      });
    } catch (error) {
      // 错误已自动处理
    }
  };
  
  return (
    <div>
      <button onClick={handleGenerate} disabled={loading}>
        {loading ? '生成中...' : '生成内容'}
      </button>
      {error && <div className="error">{error}</div>}
      {data && <div>{data}</div>}
    </div>
  );
}
```

### 直接使用 API Client

```typescript
import { apiClient } from '../services/apiClient';

async function fetchData() {
  try {
    const response = await apiClient.get('/api/data');
    return response.data;
  } catch (error) {
    // 错误已自动处理
    throw error;
  }
}
```

## 状态管理

### 使用 AppContext

```typescript
import { useAppContext } from '../contexts/AppContext';

function SettingsComponent() {
  const { preferences, updatePreferences } = useAppContext();
  
  const handleThemeChange = (theme: 'dark' | 'light') => {
    updatePreferences({ theme });
  };
  
  return (
    <div>
      <p>当前主题: {preferences.theme}</p>
      <button onClick={() => handleThemeChange('dark')}>深色</button>
      <button onClick={() => handleThemeChange('light')}>浅色</button>
    </div>
  );
}
```

### 使用 Storage 工具

```typescript
import { Storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';

// 保存数据
Storage.set(STORAGE_KEYS.USER_PREFERENCES, {
  theme: 'dark',
  defaultModel: 'gemini-2.5-flash',
});

// 读取数据
const preferences = Storage.get(STORAGE_KEYS.USER_PREFERENCES);

// 删除数据
Storage.remove(STORAGE_KEYS.USER_PREFERENCES);
```

## 表单处理

### 表单验证

```typescript
import { Validation } from '../utils/validation';

function FormComponent() {
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = () => {
    const validation = Validation.validatePrompt(prompt);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }
    
    // 提交表单
    submitForm(prompt);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <textarea
        value={prompt}
        onChange={(e) => {
          setPrompt(e.target.value);
          setError(null);
        }}
      />
      {error && <div className="error">{error}</div>}
      <button type="submit">提交</button>
    </form>
  );
}
```

### 使用 useAsync 处理表单提交

```typescript
import { useAsync } from '../hooks';

function FormComponent() {
  const submitForm = async (data: FormData) => {
    const response = await fetch('/api/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('提交失败');
    return response.json();
  };
  
  const { data, loading, error, execute } = useAsync(submitForm, {
    onSuccess: (result) => {
      console.log('提交成功:', result);
    },
  });
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    execute(formData);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      {/* 表单字段 */}
      <button type="submit" disabled={loading}>
        {loading ? '提交中...' : '提交'}
      </button>
      {error && <div className="error">{error.message}</div>}
      {data && <div className="success">提交成功！</div>}
    </form>
  );
}
```

## 组合示例

### 完整的搜索组件

```typescript
import { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useApi } from '../hooks/useApi';
import { Validation } from '../utils/validation';

interface SearchResult {
  id: string;
  title: string;
  content: string;
}

async function searchAPI(query: string): Promise<SearchResult[]> {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error('搜索失败');
  return response.json();
}

function SearchComponent() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  
  const { data, loading, error, execute } = useApi(searchAPI, {
    onSuccess: (results) => {
      console.log('找到结果:', results.length);
    },
  });
  
  useEffect(() => {
    if (debouncedQuery) {
      const validation = Validation.validatePrompt(debouncedQuery);
      if (validation.isValid) {
        execute(debouncedQuery);
      }
    }
  }, [debouncedQuery, execute]);
  
  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索..."
        className="w-full p-2 border rounded"
      />
      {loading && <div>搜索中...</div>}
      {error && <div className="error">{error}</div>}
      {data && (
        <ul>
          {data.map((result) => (
            <li key={result.id}>{result.title}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### 设置页面组件

```typescript
import { useAppContext } from '../contexts/AppContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AVAILABLE_MODELS } from '../constants';

function SettingsComponent() {
  const { preferences, updatePreferences } = useAppContext();
  const [recentModels, setRecentModels] = useLocalStorage<string[]>(
    'recent_models',
    []
  );
  
  const handleModelSelect = (modelId: string) => {
    updatePreferences({ defaultModel: modelId });
    setRecentModels((prev) => {
      const filtered = prev.filter((id) => id !== modelId);
      return [modelId, ...filtered].slice(0, 5);
    });
  };
  
  return (
    <div>
      <h2>设置</h2>
      
      <section>
        <h3>默认模型</h3>
        <select
          value={preferences.defaultModel || ''}
          onChange={(e) => updatePreferences({ defaultModel: e.target.value })}
        >
          {AVAILABLE_MODELS.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name}
            </option>
          ))}
        </select>
      </section>
      
      <section>
        <h3>最近使用的模型</h3>
        <ul>
          {recentModels.map((modelId) => {
            const model = AVAILABLE_MODELS.find((m) => m.id === modelId);
            return model ? (
              <li key={modelId}>
                <button onClick={() => handleModelSelect(modelId)}>
                  {model.name}
                </button>
              </li>
            ) : null;
          })}
        </ul>
      </section>
    </div>
  );
}
```

## 最佳实践

1. **使用 Hooks**: 优先使用自定义 Hooks 而不是直接操作 localStorage 或处理异步逻辑
2. **错误处理**: 始终使用 ErrorHandler 处理错误
3. **类型安全**: 为所有函数和变量提供类型
4. **代码复用**: 将通用逻辑提取到 Hooks 或工具函数
5. **性能优化**: 使用 useDebounce 和 useMemo 优化性能


