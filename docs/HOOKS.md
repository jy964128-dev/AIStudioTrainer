# 自定义 Hooks 文档

本文档介绍项目中可用的自定义 React Hooks。

## 目录

- [useLocalStorage](#uselocalstorage)
- [useDebounce](#usedebounce)
- [useAsync](#useasync)
- [useApi](#useapi)

## useLocalStorage

管理 localStorage 的 Hook，提供类型安全的存储操作。

### 用法

```typescript
import { useLocalStorage } from '../hooks';

function MyComponent() {
  const [value, setValue, removeValue] = useLocalStorage<string>('myKey', 'default');
  
  return (
    <div>
      <p>当前值: {value}</p>
      <button onClick={() => setValue('新值')}>更新</button>
      <button onClick={() => setValue(prev => prev + '!')}>追加</button>
      <button onClick={removeValue}>删除</button>
    </div>
  );
}
```

### API

- **参数**:
  - `key: string` - localStorage 键名
  - `initialValue: T` - 初始值

- **返回值**: `[T, (value: T | ((val: T) => T)) => void, () => void]`
  - `value`: 当前存储的值
  - `setValue`: 更新值的函数（支持函数式更新）
  - `removeValue`: 删除值的函数

### 特性

- 自动同步到 localStorage
- 类型安全
- 支持函数式更新
- 自动处理错误

## useDebounce

防抖 Hook，延迟更新值直到停止输入。

### 用法

```typescript
import { useDebounce } from '../hooks';
import { useState, useEffect } from 'react';

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  useEffect(() => {
    if (debouncedSearchTerm) {
      // 执行搜索，只在用户停止输入 500ms 后执行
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

### API

- **参数**:
  - `value: T` - 要防抖的值
  - `delay: number` - 延迟时间（毫秒），默认 500

- **返回值**: `T` - 防抖后的值

### 使用场景

- 搜索输入
- 表单验证
- API 请求优化

## useAsync

管理异步操作的 Hook，自动处理加载状态和错误。

### 用法

```typescript
import { useAsync } from '../hooks';

function DataComponent() {
  const fetchData = async () => {
    const response = await fetch('/api/data');
    if (!response.ok) throw new Error('请求失败');
    return response.json();
  };
  
  const { data, loading, error, execute, reset } = useAsync(fetchData, {
    immediate: false, // 是否立即执行
    onSuccess: (data) => {
      console.log('成功:', data);
    },
    onError: (error) => {
      console.error('错误:', error);
    },
  });
  
  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error.message}</div>;
  
  return (
    <div>
      <button onClick={execute}>加载数据</button>
      <button onClick={reset}>重置</button>
      {data && <pre>{JSON.stringify(data, null, 2)}</pre>}
    </div>
  );
}
```

### API

- **参数**:
  - `asyncFunction: () => Promise<T>` - 异步函数
  - `options?: UseAsyncOptions`:
    - `immediate?: boolean` - 是否立即执行，默认 false
    - `onSuccess?: (data: T) => void` - 成功回调
    - `onError?: (error: Error) => void` - 错误回调

- **返回值**:
  - `data: T | null` - 异步操作的结果
  - `loading: boolean` - 是否正在加载
  - `error: Error | null` - 错误对象
  - `execute: () => Promise<void>` - 执行异步函数
  - `reset: () => void` - 重置状态

### 特性

- 自动管理加载状态
- 自动处理错误
- 支持成功/错误回调
- 组件卸载时自动取消

## useApi

专门用于 API 调用的 Hook，集成错误处理。

### 用法

```typescript
import { useApi } from '../hooks';
import { generateContent } from '../services/geminiService';

function PlaygroundComponent() {
  const { data, loading, error, execute, reset } = useApi(
    generateContent,
    {
      onSuccess: (result) => {
        console.log('生成成功:', result);
      },
      onError: (error) => {
        console.error('生成失败:', error);
      },
    }
  );
  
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

### API

- **参数**:
  - `apiFunction: (params: P) => Promise<T>` - API 函数
  - `options?: UseApiOptions<T>`:
    - `onSuccess?: (data: T) => void` - 成功回调
    - `onError?: (error: Error) => void` - 错误回调

- **返回值**:
  - `data: T | null` - API 响应数据
  - `loading: boolean` - 是否正在加载
  - `error: string | null` - 错误消息（用户友好）
  - `execute: (params: P) => Promise<T>` - 执行 API 调用
  - `reset: () => void` - 重置状态

### 特性

- 自动错误处理
- 用户友好的错误消息
- 自动错误日志记录
- 类型安全

## 组合使用示例

### 搜索功能

```typescript
import { useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useApi } from '../hooks/useApi';

function SearchComponent() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  
  const { data, loading, error, execute } = useApi(searchApi);
  
  useEffect(() => {
    if (debouncedQuery) {
      execute({ query: debouncedQuery });
    }
  }, [debouncedQuery]);
  
  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索..."
      />
      {loading && <div>搜索中...</div>}
      {error && <div>错误: {error}</div>}
      {data && <SearchResults results={data} />}
    </div>
  );
}
```

### 表单持久化

```typescript
import { useLocalStorage } from '../hooks/useLocalStorage';

function FormComponent() {
  const [formData, setFormData] = useLocalStorage('form', {
    name: '',
    email: '',
  });
  
  return (
    <form>
      <input
        value={formData.name}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
      />
      <input
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
      />
    </form>
  );
}
```

## 最佳实践

1. **类型安全**: 始终为 Hooks 提供类型参数
2. **错误处理**: 使用 `useApi` 时利用内置错误处理
3. **性能优化**: 使用 `useDebounce` 减少不必要的 API 调用
4. **状态管理**: 使用 `useLocalStorage` 持久化用户偏好
5. **组合使用**: 多个 Hooks 可以组合使用以实现复杂功能

## 注意事项

- `useLocalStorage` 在 SSR 环境中可能有问题，需要检查 `window` 对象
- `useDebounce` 的延迟时间应根据实际需求调整
- `useAsync` 和 `useApi` 在组件卸载时会自动清理
- 所有 Hooks 都遵循 React Hooks 规则


