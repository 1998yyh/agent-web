# DevAgent Web

> 多 Agent 工作流可视化前端

---

## 技术栈

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **Tailwind CSS** - 样式
- **Zustand** - 状态管理
- **React Router** - 路由

---

## 功能特性

### 首页/Dashboard
- 工作流列表展示
- 创建新工作流
- 统计信息卡片

### 工作流详情页
- 5 个阶段的可视化展示
- 每个阶段的产出物查看
- 与 Agent 对话功能
- 进度条显示整体进度

### 阶段卡片
每个阶段支持：
- 展开/折叠查看内容
- 查看产出物（文档/代码）
- 查看对话历史
- 发送新消息给 Agent

---

## 项目结构

```
dev-agent-web/
├── src/
│   ├── components/
│   │   ├── ui/              # UI 基础组件
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   └── ProgressBar.tsx
│   │   ├── workflow/        # 工作流组件
│   │   │   ├── WorkflowList.tsx
│   │   │   ├── StageCard.tsx
│   │   │   └── WorkflowDetailView.tsx
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   └── WorkflowPage.tsx
│   ├── stores/
│   │   └── workflowStore.ts  # Zustand Store
│   ├── services/
│   │   └── api.ts            # API 服务
│   ├── types/
│   │   └── index.ts          # TypeScript 类型
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发

```bash
npm run dev
```

访问 http://localhost:5173

### 构建

```bash
npm run build
```

---

## API 配置

当前使用模拟数据，在 `src/services/api.ts` 中：

```typescript
const USE_MOCK = true;  // 设置为 false 切换到真实 API
```

### 待实现的 API 端点

| 方法 | 端点 | 说明 |
|------|------|------|
| GET | `/api/workflows` | 获取所有工作流 |
| GET | `/api/workflows/:id` | 获取工作流详情 |
| POST | `/api/workflows` | 创建新工作流 |
| POST | `/api/workflows/:id/resume` | 恢复工作流 |
| POST | `/api/workflows/:id/stages/:stage/chat` | 与 Agent 对话 |
| PATCH | `/api/workflows/:id/stages/:stage/output` | 更新产出物 |

---

## 状态管理

使用 Zustand 管理工作流状态：

```typescript
import { useWorkflowStore } from './stores/workflowStore';

// 获取工作流列表
const workflows = useWorkflowStore(state => state.workflows);

// 更新阶段产出
const updateStageOutput = useWorkflowStore(state => state.updateStageOutput);
```

---

## 后续工作

### 高优先级
- [ ] 对接后端 REST API
- [ ] 实现 WebSocket 实时通信
- [ ] 错误处理与加载状态

### 中优先级
- [ ] Monaco Editor 代码编辑器
- [ ] 工作流导出功能
- [ ] 对话历史优化

### 低优先级
- [ ] 深色模式
- [ ] 响应式优化
- [ ] 统计图表

---

## License

MIT
