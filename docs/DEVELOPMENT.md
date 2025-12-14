# 开发指南

## 目录

- [环境设置](#环境设置)
- [开发工作流](#开发工作流)
- [代码规范](#代码规范)
- [自定义 Hooks](#自定义-hooks)
- [组件开发](#组件开发)
- [API 集成](#api-集成)
- [调试技巧](#调试技巧)
- [常见问题](#常见问题)

## 环境设置

### 前置要求

- Node.js 18+ 
- npm 或 yarn
- Git

### 初始设置

1. **克隆仓库**
   ```bash
   git clone <repository-url>
   cd AIStudioTrainer
   ```

2. **安装前端依赖**
   ```bash
   cd frontend
   npm install
   ```

3. **安装后端依赖（可选）**
   ```bash
   cd ../backend
   npm install
   ```

4. **配置环境变量**
   
   前端：复制 `frontend/.env.example` 到 `frontend/.env.local`
   ```bash
   cd frontend
   cp .env.example .env.local
   # 编辑 .env.local 添加 GEMINI_API_KEY
   ```
   
   后端：复制 `backend/.env.example` 到 `backend/.env`
   ```bash
   cd backend
   cp .env.example .env
   # 编辑 .env 添加配置
   ```

## 开发工作流

### 启动开发服务器

**前端开发**
```bash
cd frontend
npm run dev
```
访问 http://localhost:3000

**后端开发（可选）**
```bash
cd backend
npm run dev
```
后端运行在 http://localhost:3001

### 构建项目

**前端构建**
```bash
cd frontend
npm run build
```

**后端构建**
```bash
cd backend
npm run build
```

### 代码检查

```bash
# 前端
cd frontend
npm run lint  # 如果配置了 ESLint

# 后端
cd backend
npm run lint
```

## 代码规范

### TypeScript

- 使用严格的 TypeScript 配置
- 所有函数和变量都要有明确的类型
- 避免使用 `any`，优先使用 `unknown`
- 使用接口定义对象类型

```typescript
// ✅ 好的做法
interface User {
  id: string;
  name: string;
}

function getUser(id: string): Promise<User> {
  // ...
}

// ❌ 避免
function getUser(id: any): any {
  // ...
}
```

### React 组件

- 使用函数式组件和 Hooks
- 组件名使用 PascalCase
- Props 使用接口定义
- 使用 `React.FC` 或直接定义函数

```typescript
// ✅ 推荐
interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ onClick, children }) => {
  return <button onClick={onClick}>{children}</button>;
};

// 或者
function Button({ onClick, children }: ButtonProps) {
  return <button onClick={onClick}>{children}</button>;
}
```

### 文件命名

- 组件文件：`PascalCase.tsx`（如 `Playground.tsx`）
- 工具文件：`camelCase.ts`（如 `errorHandler.ts`）
- 类型文件：`camelCase.ts`（如 `types.ts`）
- Hook 文件：`camelCase.ts`（如 `useLocalStorage.ts`）

### 目录结构

```
frontend/
├── components/     # React 组件
├── hooks/         # 自定义 Hooks
├── contexts/      # Context 提供者
├── services/      # API 服务
├── utils/         # 工具函数
├── types.ts       # 类型定义
└── constants.ts   # 常量
```

## 自定义 Hooks

### useLocalStorage

用于管理 localStorage 的 Hook：

```typescript
import { useLocalStorage } from '../hooks';

function MyComponent() {
  const [value, setValue, removeValue] = useLocalStorage('key', 'default');
  
  return (
    <div>
      <p>{value}</p>
      <button onClick={() => setValue('new value')}>更新</button>
      <button onClick={removeValue}>删除</button>
    </div>
  );
}
```

### useDebounce

防抖 Hook，用于延迟执行：

```typescript
import { useDebounce } from '../hooks';

function SearchComponent() {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  
  useEffect(() => {
    if (debouncedSearchTerm) {
      // 执行搜索
    }
  }, [debouncedSearchTerm]);
}
```

### useAsync

异步操作 Hook：

```typescript
import { useAsync } from '../hooks';

function DataComponent() {
  const { data, loading, error, execute } = useAsync(
    async () => {
      const response = await fetch('/api/data');
      return response.json();
    },
    { immediate: true }
  );
  
  if (loading) return <div>加载中...</div>;
  if (error) return <div>错误: {error.message}</div>;
  return <div>{JSON.stringify(data)}</div>;
}
```

### useApi

API 调用 Hook：

```typescript
import { useApi } from '../hooks';
import { generateContent } from '../services/geminiService';

function PlaygroundComponent() {
  const { data, loading, error, execute } = useApi(generateContent);
  
  const handleSubmit = async () => {
    await execute({
      modelId: 'gemini-2.5-flash',
      prompt: 'Hello',
    });
  };
}
```

## 组件开发

### 创建新组件

1. 在 `frontend/components/` 创建文件
2. 定义 Props 接口
3. 实现组件逻辑
4. 导出组件

```typescript
// components/MyComponent.tsx
import React from 'react';

interface MyComponentProps {
  title: string;
  onClick?: () => void;
}

export const MyComponent: React.FC<MyComponentProps> = ({ 
  title, 
  onClick 
}) => {
  return (
    <div onClick={onClick}>
      <h2>{title}</h2>
    </div>
  );
};

export default MyComponent;
```

### 使用 Context

```typescript
import { useAppContext } from '../contexts/AppContext';

function MyComponent() {
  const { error, setError, preferences } = useAppContext();
  
  // 使用全局状态
}
```

### 错误处理

```typescript
import { ErrorHandler, ErrorType } from '../utils/errorHandler';

try {
  // 执行操作
} catch (error) {
  const appError = ErrorHandler.handleApiError(error);
  // 显示错误消息
}
```

## API 集成

### 使用 Gemini Service

```typescript
import { generateContent } from '../services/geminiService';

const result = await generateContent(
  'gemini-2.5-flash',
  'Hello, world!',
  'You are a helpful assistant',
  1.0
);
```

### 使用 API Client

```typescript
import { apiClient } from '../services/apiClient';

const response = await apiClient.post('/api/endpoint', {
  data: 'value'
});
```

## 调试技巧

### React DevTools

安装 React DevTools 浏览器扩展，用于：
- 检查组件树
- 查看 Props 和 State
- 性能分析

### 浏览器控制台

使用 `console.log`、`console.error` 等调试：

```typescript
console.log('Debug info:', { data, state });
console.error('Error:', error);
```

### 网络请求

使用浏览器开发者工具的 Network 标签：
- 查看 API 请求
- 检查请求/响应头
- 分析性能

### TypeScript 错误

IDE 会实时显示 TypeScript 错误，确保：
- 所有类型正确
- 没有未使用的变量
- 导入路径正确

## 常见问题

### 1. API 密钥未配置

**问题**: `GEMINI_API_KEY is not defined`

**解决**: 
- 检查 `.env.local` 文件是否存在
- 确认 `GEMINI_API_KEY` 已设置
- 重启开发服务器

### 2. 模块找不到

**问题**: `Cannot find module '../hooks'`

**解决**:
- 检查文件路径是否正确
- 确认文件已创建
- 检查 `tsconfig.json` 路径配置

### 3. 类型错误

**问题**: TypeScript 类型错误

**解决**:
- 检查类型定义
- 使用类型断言（谨慎）
- 更新类型定义

### 4. 样式不生效

**问题**: Tailwind CSS 样式不显示

**解决**:
- 确认 `index.css` 已导入
- 检查 Tailwind 配置
- 重启开发服务器

### 5. 热重载不工作

**问题**: 代码更改后页面不更新

**解决**:
- 检查文件保存
- 重启开发服务器
- 清除浏览器缓存

## 最佳实践

1. **组件拆分**: 保持组件小而专注
2. **代码复用**: 使用 Hooks 和工具函数
3. **类型安全**: 充分利用 TypeScript
4. **错误处理**: 始终处理可能的错误
5. **性能优化**: 使用 `useMemo` 和 `useCallback`
6. **代码审查**: 提交前检查代码
7. **文档更新**: 更新相关文档

## 资源

- [React 文档](https://react.dev/)
- [TypeScript 文档](https://www.typescriptlang.org/)
- [Vite 文档](https://vitejs.dev/)
- [Tailwind CSS 文档](https://tailwindcss.com/)
- [Gemini API 文档](https://ai.google.dev/gemini-api/docs)


