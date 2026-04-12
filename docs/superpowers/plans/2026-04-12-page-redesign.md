# DevAgent Web 页面重构实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有的左右两栏 Dashboard 布局重构为时间线式 + 阶段聚焦的工作区布局，支持多工作流管理。

**Architecture:** AppLayout 作为全局壳组件，包含 TopNavBar 和可折叠 WorkflowDrawer。路由只有 `/`（欢迎页/重定向）和 `/workflow/:id`（主工作区）。工作区左侧是 5 阶段时间线，右侧是当前阶段的产出物 + 对话 + 输入。全部状态通过 Zustand store 管理。

**Tech Stack:** React 19, TypeScript 6, Zustand 5, react-router-dom 7, Tailwind CSS 4, Vite 8

---

## 文件结构

### 新建文件

| 文件 | 职责 |
|------|------|
| `src/components/layout/AppLayout.tsx` | 全局布局壳：TopNavBar + Drawer + 内容区 + 路由出口 |
| `src/components/layout/TopNavBar.tsx` | 顶部导航栏：Logo + 工作流名称 + 状态徽章 + ≡ 按钮 |
| `src/components/layout/WorkflowDrawer.tsx` | 可折叠侧边抽屉：搜索 + 工作流列表 + 内联新建 |
| `src/components/workflow/StageTimeline.tsx` | 左侧 5 阶段时间线，支持点击切换 |
| `src/components/workflow/StageWorkspace.tsx` | 右侧工作区壳：信息栏 + 产出物 + 对话 + 输入 |
| `src/components/workflow/OutputPanel.tsx` | 产出物面板：查看/编辑模式切换，代码风格渲染 |
| `src/components/workflow/ChatMessageList.tsx` | 对话消息流：AI/用户消息气泡列表 |
| `src/pages/WelcomePage.tsx` | 欢迎页：Logo + 创建表单 + 模板建议 |

### 修改文件

| 文件 | 变更 |
|------|------|
| `src/stores/workflowStore.ts` | 新增 `currentStageId`、`drawerOpen`、`searchQuery` 状态和相关 actions |
| `src/App.tsx` | 移除旧路由，改为 AppLayout 包裹新路由 |
| `src/components/ui/ChatInput.tsx` | 增加 Enter 发送、Shift+Enter 换行支持，改为 textarea |
| `src/index.css` | 新增脉冲动画 `@keyframes pulse-dot` |

### 删除文件

| 文件 | 原因 |
|------|------|
| `src/pages/HomePage.tsx` | 被 WelcomePage + AppLayout 替代 |
| `src/components/workflow/WorkflowDetailView.tsx` | 被 StageTimeline + StageWorkspace 替代 |
| `src/components/workflow/StageCard.tsx` | 功能拆分到 StageTimeline + OutputPanel + ChatMessageList |
| `src/components/workflow/WorkflowList.tsx` | 功能合并到 WorkflowDrawer |
| `src/App.css` | 与 index.css 重复，全部样式迁移到 index.css |

---

## Task 1: 扩展 Zustand Store

**Files:**
- Modify: `src/stores/workflowStore.ts`

- [ ] **Step 1: 添加新的状态字段和 actions**

在 `workflowStore.ts` 中增加以下内容：

```ts
// 在 WorkflowState interface 中新增：
currentStageId: StageName | null;
drawerOpen: boolean;
searchQuery: string;

// 新增 actions
setCurrentStageId: (stageId: StageName) => void;
setDrawerOpen: (open: boolean) => void;
toggleDrawer: () => void;
setSearchQuery: (query: string) => void;
```

在 store 实现中添加初始值和实现：

```ts
currentStageId: null,
drawerOpen: false,
searchQuery: '',

setCurrentStageId: (stageId) => set({ currentStageId: stageId }),
setDrawerOpen: (open) => set({ drawerOpen: open }),
toggleDrawer: () => set((state) => ({ drawerOpen: !state.drawerOpen })),
setSearchQuery: (query) => set({ searchQuery: query }),
```

同时在 `setCurrentWorkflow` action 中，当设置新工作流时自动设置 `currentStageId` 为当前运行中的阶段（或第一个未完成的阶段）：

```ts
setCurrentWorkflow: (workflow) => set({
  currentWorkflow: workflow,
  currentStageId: workflow
    ? (workflow.stages.find(s => s.status === 'running')?.name ??
       workflow.stages.find(s => s.status === 'pending')?.name ??
       workflow.stages[0]?.name ??
       null)
    : null,
}),
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS（无新增错误）

- [ ] **Step 3: 提交**

```bash
git add src/stores/workflowStore.ts
git commit -m "feat(store): 新增 currentStageId、drawerOpen、searchQuery 状态"
```

---

## Task 2: 更新 CSS 动画 + 清理 App.css

**Files:**
- Modify: `src/index.css`
- Delete: `src/App.css`

- [ ] **Step 1: 在 `index.css` 末尾新增脉冲动画和抽屉过渡**

在 `src/index.css` 的 `@tailwind utilities;` 之后追加：

```css
/* 脉冲动画 - 用于当前阶段时间线节点 */
@keyframes pulse-dot {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(124, 58, 237, 0.4);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(124, 58, 237, 0);
  }
}

.animate-pulse-dot {
  animation: pulse-dot 2s ease-in-out infinite;
}

/* 抽屉滑入滑出 */
.drawer-enter {
  transform: translateX(-100%);
}

.drawer-enter-active {
  transform: translateX(0);
  transition: transform 300ms ease-out;
}

.drawer-exit {
  transform: translateX(0);
}

.drawer-exit-active {
  transform: translateX(-100%);
  transition: transform 300ms ease-in;
}

/* 遮罩淡入淡出 */
.overlay-enter {
  opacity: 0;
}

.overlay-enter-active {
  opacity: 1;
  transition: opacity 200ms ease-out;
}

.overlay-exit {
  opacity: 1;
}

.overlay-exit-active {
  opacity: 0;
  transition: opacity 200ms ease-in;
}
```

- [ ] **Step 2: 删除 `src/App.css`**

- [ ] **Step 3: 更新 `src/main.tsx`，移除 App.css 引用**

读取 `src/main.tsx`，删除 `import './App.css'` 这一行。

- [ ] **Step 4: 运行 dev 确认页面仍可加载**

Run: `npm run dev`
Expected: 页面正常加载（暂未使用新动画，但不应报错）

- [ ] **Step 5: 提交**

```bash
git add src/index.css src/App.css src/main.tsx
git commit -m "feat(css): 新增脉冲动画和抽屉过渡样式，删除重复的 App.css"
```

---

## Task 3: 创建 TopNavBar 组件

**Files:**
- Create: `src/components/layout/TopNavBar.tsx`

- [ ] **Step 1: 创建 TopNavBar 组件**

```tsx
// 顶部导航栏组件

import React from 'react';
import { Badge } from '../ui/Badge';
import { useWorkflowStore } from '../../stores/workflowStore';

export const TopNavBar: React.FC = () => {
  const { currentWorkflow, toggleDrawer } = useWorkflowStore();

  const getStatusBadge = () => {
    if (!currentWorkflow) return null;
    switch (currentWorkflow.status) {
      case 'completed':
        return <Badge variant="success">已完成</Badge>;
      case 'running':
        return <Badge variant="info">进行中</Badge>;
      case 'failed':
        return <Badge variant="error">失败</Badge>;
      default:
        return null;
    }
  };

  return (
    <header className="h-14 bg-gray-900 text-white flex items-center justify-between px-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleDrawer}
          className="w-8 h-8 rounded flex items-center justify-center hover:bg-gray-700 transition-colors"
          aria-label="切换侧边栏"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span className="font-semibold text-sm">DevAgent</span>
        {currentWorkflow && (
          <>
            <span className="text-gray-600">|</span>
            <span className="text-gray-300 text-sm truncate max-w-xs">
              {currentWorkflow.user_request}
            </span>
          </>
        )}
      </div>
      <div className="flex items-center gap-3">
        {getStatusBadge()}
        {currentWorkflow && (
          <span className="text-gray-500 text-xs">
            {currentWorkflow.workflow_id}
          </span>
        )}
      </div>
    </header>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/layout/TopNavBar.tsx
git commit -m "feat(layout): 创建 TopNavBar 顶部导航栏组件"
```

---

## Task 4: 创建 WorkflowDrawer 组件

**Files:**
- Create: `src/components/layout/WorkflowDrawer.tsx`

- [ ] **Step 1: 创建 WorkflowDrawer 组件**

```tsx
// 工作流抽屉侧边栏组件

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useWorkflowStore } from '../../stores/workflowStore';
import { createWorkflow } from '../../services/api';
import { Badge } from '../ui/Badge';

export const WorkflowDrawer: React.FC = () => {
  const {
    workflows,
    drawerOpen,
    searchQuery,
    setDrawerOpen,
    setSearchQuery,
    addWorkflow,
    setCurrentWorkflow,
  } = useWorkflowStore();

  const navigate = useNavigate();
  const location = useLocation();
  const [creating, setCreating] = useState(false);
  const [newRequest, setNewRequest] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const filtered = workflows.filter(w =>
    w.user_request.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (workflowId: string) => {
    if (location.pathname !== `/workflow/${workflowId}`) {
      navigate(`/workflow/${workflowId}`);
    }
    setDrawerOpen(false);
  };

  const handleCreate = async () => {
    if (!newRequest.trim()) return;
    setCreating(true);
    try {
      const workflow = await createWorkflow(newRequest.trim());
      addWorkflow(workflow);
      setNewRequest('');
      setShowNewForm(false);
      setDrawerOpen(false);
      navigate(`/workflow/${workflow.workflow_id}`);
    } catch (error) {
      console.error('Failed to create workflow:', error);
    } finally {
      setCreating(false);
    }
  };

  if (!drawerOpen) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={() => setDrawerOpen(false)}
      />

      {/* 抽屉 */}
      <div className="fixed left-0 top-14 bottom-0 w-[280px] bg-white border-r border-gray-200 z-50 flex flex-col shadow-xl">
        {/* 头部 */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-gray-900">工作流</span>
            <button
              onClick={() => setShowNewForm(!showNewForm)}
              className="w-6 h-6 rounded-md bg-purple-600 text-white flex items-center justify-center text-lg leading-none hover:bg-purple-700 transition-colors"
            >
              +
            </button>
          </div>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索工作流..."
            className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-1 focus:ring-purple-500"
          />
        </div>

        {/* 内联新建表单 */}
        {showNewForm && (
          <div className="p-4 border-b border-gray-200 bg-purple-50">
            <textarea
              value={newRequest}
              onChange={(e) => setNewRequest(e.target.value)}
              placeholder="描述项目需求..."
              rows={3}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <div className="flex justify-end mt-2 gap-2">
              <button
                onClick={() => { setShowNewForm(false); setNewRequest(''); }}
                className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                disabled={creating || !newRequest.trim()}
                className="px-3 py-1 text-xs bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
              >
                {creating ? '创建中...' : '创建'}
              </button>
            </div>
          </div>
        )}

        {/* 工作流列表 */}
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs">
              {searchQuery ? '没有匹配的工作流' : '暂无工作流'}
            </div>
          ) : (
            filtered.map((wf) => {
              const isActive = location.pathname === `/workflow/${wf.workflow_id}`;
              const stageLabel = wf.current_stage === 'requirements' ? '需求分析'
                : wf.current_stage === 'design' ? '技术方案'
                : wf.current_stage === 'coding' ? 'AI 编码'
                : wf.current_stage === 'testing' ? '测试生成'
                : '交付审查';

              return (
                <div
                  key={wf.workflow_id}
                  onClick={() => handleSelect(wf.workflow_id)}
                  className={`p-3 rounded-xl mb-1 cursor-pointer transition-colors border ${
                    isActive
                      ? 'bg-purple-50 border-purple-400'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-medium truncate max-w-[160px] ${
                      isActive ? 'text-gray-900' : 'text-gray-700'
                    }`}>
                      {wf.user_request}
                    </span>
                    {wf.status === 'completed' && <Badge variant="success">已完成</Badge>}
                    {wf.status === 'running' && <Badge variant="info">进行中</Badge>}
                    {wf.status === 'failed' && <Badge variant="error">失败</Badge>}
                  </div>
                  <div className="text-[10px] text-gray-400 mb-2">
                    {stageLabel} · {wf.stages_completed.length}/5
                  </div>
                  <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        wf.status === 'failed' ? 'bg-red-400' : 'bg-purple-500'
                      }`}
                      style={{ width: `${(wf.stages_completed.length / 5) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/layout/WorkflowDrawer.tsx
git commit -m "feat(layout): 创建 WorkflowDrawer 可折叠侧边栏组件"
```

---

## Task 5: 创建 StageTimeline 组件

**Files:**
- Create: `src/components/workflow/StageTimeline.tsx`

- [ ] **Step 1: 创建 StageTimeline 组件**

```tsx
// 阶段时间线组件

import React from 'react';
import { STAGES, type StageName, type WorkflowStage } from '../../types';
import { useWorkflowStore } from '../../stores/workflowStore';

export const StageTimeline: React.FC = () => {
  const { currentWorkflow, currentStageId, setCurrentStageId } = useWorkflowStore();

  if (!currentWorkflow) return null;

  const stages = STAGES.map((config) => {
    const stage = currentWorkflow.stages.find(s => s.name === config.name);
    return { config, stage: stage as WorkflowStage | undefined };
  });

  return (
    <div className="w-[220px] border-r border-gray-200 bg-white p-4 flex-shrink-0">
      <div className="text-[11px] text-gray-400 uppercase tracking-wider mb-5">
        阶段进度
      </div>

      <div className="relative pl-6">
        {/* 竖线 - 已完成部分 */}
        <div className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-gray-200" />
        {/* 竖线 - 紫色进度 */}
        {(() => {
          const completedCount = stages.filter(s => s.stage?.status === 'completed').length;
          if (completedCount > 0) {
            const height = `${(completedCount / stages.length) * 100}%`;
            return (
              <div
                className="absolute left-[9px] top-3 w-[2px] bg-purple-500"
                style={{ height }}
              />
            );
          }
          return null;
        })()}

        {stages.map(({ config, stage }) => {
          const isActive = currentStageId === config.name;
          const status = stage?.status ?? 'pending';

          return (
            <div
              key={config.name}
              onClick={() => setCurrentStageId(config.name)}
              className={`relative pb-6 cursor-pointer group last:pb-0 ${
                isActive ? 'bg-purple-50 -mx-2 px-2 rounded-lg' : ''
              }`}
            >
              {/* 节点圆圈 */}
              <div className="absolute left-[-24px] top-1">
                {status === 'completed' && (
                  <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                {status === 'running' && (
                  <div className="w-5 h-5 rounded-full bg-purple-500 animate-pulse-dot flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                )}
                {status === 'failed' && (
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                )}
                {(status === 'pending' || status === 'modified') && (
                  <div className={`w-5 h-5 rounded-full border-2 ${
                    status === 'modified'
                      ? 'border-yellow-400 bg-yellow-50'
                      : 'border-gray-300 bg-white'
                  }`} />
                )}
              </div>

              {/* 文字 */}
              <div>
                <div className={`text-[13px] font-semibold ${
                  isActive ? 'text-purple-600' :
                  status === 'completed' ? 'text-gray-900' :
                  status === 'failed' ? 'text-red-500' :
                  'text-gray-400'
                }`}>
                  {config.label}
                </div>
                <div className={`text-[11px] ${
                  isActive ? 'text-purple-400' : 'text-gray-400'
                }`}>
                  {config.agentName}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/workflow/StageTimeline.tsx
git commit -m "feat(workflow): 创建 StageTimeline 时间线组件"
```

---

## Task 6: 创建 ChatMessageList 组件

**Files:**
- Create: `src/components/workflow/ChatMessageList.tsx`

- [ ] **Step 1: 创建 ChatMessageList 组件**

```tsx
// 对话消息列表组件

import React, { useRef, useEffect } from 'react';
import type { ChatMessage } from '../../types';

interface ChatMessageListProps {
  messages: ChatMessage[];
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({ messages }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (messages.length === 0) return null;

  return (
    <div className="py-4 space-y-3">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
        >
          {/* 头像 */}
          <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-medium ${
            msg.role === 'agent'
              ? 'bg-purple-100 text-purple-600'
              : 'bg-blue-500 text-white'
          }`}>
            {msg.role === 'agent' ? 'AI' : '你'}
          </div>

          {/* 消息气泡 */}
          <div className={`max-w-[80%] px-3 py-2 rounded-xl text-[13px] leading-relaxed ${
            msg.role === 'user'
              ? 'bg-purple-600 text-white rounded-tr-sm'
              : 'bg-gray-100 text-gray-800 rounded-tl-sm'
          }`}>
            {msg.content}
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/workflow/ChatMessageList.tsx
git commit -m "feat(workflow): 创建 ChatMessageList 对话消息列表组件"
```

---

## Task 7: 创建 OutputPanel 组件

**Files:**
- Create: `src/components/workflow/OutputPanel.tsx`

- [ ] **Step 1: 创建 OutputPanel 组件**

```tsx
// 产出物面板组件

import React, { useState } from 'react';
import type { WorkflowStage } from '../../types';

interface OutputPanelProps {
  stage: WorkflowStage;
  onSave: (output: string) => void;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({ stage, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(stage.output);

  const statusLabel = stage.status === 'running' ? '生成中'
    : stage.status === 'completed' ? '已完成'
    : stage.modified_by_user ? '已修改'
    : '等待中';

  const statusColor = stage.status === 'running' ? 'bg-blue-100 text-blue-700'
    : stage.status === 'completed' ? 'bg-green-100 text-green-700'
    : stage.modified_by_user ? 'bg-yellow-100 text-yellow-700'
    : 'bg-gray-100 text-gray-500';

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(stage.output);
    setEditing(false);
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-700">产出物</span>
          <span className={`text-[10px] px-2 py-0.5 rounded ${statusColor}`}>
            {statusLabel}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {!editing && (
            <button
              onClick={() => { setDraft(stage.output); setEditing(true); }}
              className="hover:text-gray-600 transition-colors"
            >
              编辑
            </button>
          )}
          <button
            onClick={() => navigator.clipboard.writeText(stage.output)}
            className="hover:text-gray-600 transition-colors"
          >
            复制
          </button>
        </div>
      </div>

      {/* 内容区 */}
      {editing ? (
        <div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-3 bg-gray-900 text-gray-200 rounded-lg text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            rows={10}
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded-md hover:bg-purple-700"
            >
              保存
            </button>
          </div>
        </div>
      ) : (
        <pre className="p-3 bg-gray-900 text-gray-200 rounded-lg text-sm font-mono overflow-x-auto whitespace-pre-wrap max-h-64 overflow-y-auto">
          {stage.output || '暂无内容'}
        </pre>
      )}
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/workflow/OutputPanel.tsx
git commit -m "feat(workflow): 创建 OutputPanel 产出物面板组件（含编辑模式）"
```

---

## Task 8: 更新 ChatInput 组件

**Files:**
- Modify: `src/components/ui/ChatInput.tsx`

- [ ] **Step 1: 将 input 改为 textarea，支持 Enter 发送 / Shift+Enter 换行**

完整替换 `src/components/ui/ChatInput.tsx`：

```tsx
// 聊天输入框组件

import React, { useState, useRef } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  placeholder?: string;
  loading?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  placeholder = '输入消息...',
  loading = false,
}) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = () => {
    if (input.trim() && !loading) {
      onSend(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl p-2">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={1}
        className="flex-1 resize-none bg-transparent text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none px-2 py-1.5 max-h-32"
        disabled={loading}
      />
      <button
        onClick={handleSubmit}
        disabled={loading || !input.trim()}
        className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center hover:bg-purple-700 disabled:opacity-40 disabled:hover:bg-purple-600 transition-colors flex-shrink-0"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/ui/ChatInput.tsx
git commit -m "feat(ui): ChatInput 改为 textarea，支持 Enter 发送和 Shift+Enter 换行"
```

---

## Task 9: 创建 StageWorkspace 组件

**Files:**
- Create: `src/components/workflow/StageWorkspace.tsx`

- [ ] **Step 1: 创建 StageWorkspace 组件**

```tsx
// 阶段工作区组件 - 右侧主区域

import React from 'react';
import { STAGES, type StageName, type WorkflowStage } from '../../types';
import { useWorkflowStore } from '../../stores/workflowStore';
import { OutputPanel } from './OutputPanel';
import { ChatMessageList } from './ChatMessageList';
import { ChatInput } from '../ui/ChatInput';

export const StageWorkspace: React.FC = () => {
  const {
    currentWorkflow,
    currentStageId,
    setCurrentStageId,
    updateStageOutput,
    addChatMessage,
  } = useWorkflowStore();

  if (!currentWorkflow || !currentStageId) return null;

  const stageIndex = STAGES.findIndex(s => s.name === currentStageId);
  const stageConfig = STAGES[stageIndex];
  const stage = currentWorkflow.stages.find(s => s.name === currentStageId) as WorkflowStage;

  const hasPrev = stageIndex > 0;
  const hasNext = stageIndex < STAGES.length - 1;

  const handlePrev = () => {
    if (hasPrev) setCurrentStageId(STAGES[stageIndex - 1].name);
  };

  const handleNext = () => {
    if (hasNext) setCurrentStageId(STAGES[stageIndex + 1].name);
  };

  const handleSendMessage = (message: string) => {
    const userMessage = {
      id: `msg_${Date.now()}`,
      role: 'user' as const,
      content: message,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(currentStageId, userMessage);

    // TODO: 接入真实 API 后替换此模拟响应
    setTimeout(() => {
      const agentMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'agent' as const,
        content: `收到你的请求："${message}"\n\n我正在处理中...`,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(currentStageId, agentMessage);
    }, 1000);
  };

  const handleSaveOutput = (output: string) => {
    updateStageOutput(currentStageId, output);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* 阶段信息栏 */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex items-center justify-between flex-shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="bg-purple-600 text-white px-2 py-0.5 rounded text-[11px]">
              阶段 {stageIndex + 1}/{STAGES.length}
            </span>
            <h2 className="text-lg font-bold text-gray-900">{stageConfig.label}</h2>
          </div>
          <p className="text-sm text-gray-500">{stageConfig.description}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handlePrev}
            disabled={!hasPrev}
            className="px-3 py-1.5 text-xs rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:hover:bg-gray-100 transition-colors"
          >
            上一阶段
          </button>
          <button
            onClick={handleNext}
            disabled={!hasNext}
            className="px-3 py-1.5 text-xs rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-40 disabled:hover:bg-gray-100 transition-colors"
          >
            下一阶段
          </button>
        </div>
      </div>

      {/* 可滚动内容区 */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <OutputPanel stage={stage} onSave={handleSaveOutput} />
        <ChatMessageList messages={stage.conversation} />
      </div>

      {/* 底部输入区 */}
      <div className="px-6 py-3 border-t border-gray-200 bg-white flex-shrink-0">
        <ChatInput
          onSend={handleSendMessage}
          placeholder={`与 ${stageConfig.agentName} 对话...`}
        />
      </div>
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/workflow/StageWorkspace.tsx
git commit -m "feat(workflow): 创建 StageWorkspace 工作区组件（产出物 + 对话 + 输入）"
```

---

## Task 10: 创建 AppLayout 组件

**Files:**
- Create: `src/components/layout/AppLayout.tsx`

- [ ] **Step 1: 创建 AppLayout 组件**

```tsx
// 全局布局壳组件

import React from 'react';
import { TopNavBar } from './TopNavBar';
import { WorkflowDrawer } from './WorkflowDrawer';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopNavBar />
      <WorkflowDrawer />
      <div className="flex-1 flex overflow-hidden">
        {children}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/components/layout/AppLayout.tsx
git commit -m "feat(layout): 创建 AppLayout 全局布局壳组件"
```

---

## Task 11: 创建 WelcomePage 组件

**Files:**
- Create: `src/pages/WelcomePage.tsx`

- [ ] **Step 1: 创建 WelcomePage 组件**

```tsx
// 欢迎页组件 - 空状态首页

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore } from '../../stores/workflowStore';
import { createWorkflow } from '../../services/api';

const TEMPLATES = [
  '📝 待办事项应用',
  '🌐 RESTful API 服务',
  '🤖 CLI 命令行工具',
];

export const WelcomePage: React.FC = () => {
  const [request, setRequest] = useState('');
  const [creating, setCreating] = useState(false);
  const { addWorkflow } = useWorkflowStore();
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!request.trim()) return;
    setCreating(true);
    try {
      const workflow = await createWorkflow(request.trim());
      addWorkflow(workflow);
      navigate(`/workflow/${workflow.workflow_id}`);
    } catch (error) {
      console.error('Failed to create workflow:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleTemplateClick = (template: string) => {
    setRequest(template.replace(/^[^\s]+\s/, ''));
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-[600px] w-full text-center">
        {/* Logo */}
        <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 text-3xl">
          ⚡
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          欢迎使用 DevAgent
        </h2>
        <p className="text-gray-500 text-sm mb-8">
          描述你的项目需求，AI Agent 团队将协作完成从需求分析到交付的全流程
        </p>

        {/* 创建表单 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 text-left">
          <div className="text-sm font-semibold text-gray-800 mb-3">
            创建新项目
          </div>
          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="描述你想要创建的项目，例如：创建一个 Python 计算器项目..."
            rows={4}
            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl resize-none bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <div className="flex justify-end mt-3">
            <button
              onClick={handleCreate}
              disabled={creating || !request.trim()}
              className="px-5 py-2 text-sm font-medium bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {creating ? '创建中...' : '开始工作流'}
            </button>
          </div>
        </div>

        {/* 模板建议 */}
        <div className="flex gap-3 justify-center mt-6">
          {TEMPLATES.map((t) => (
            <button
              key={t}
              onClick={() => handleTemplateClick(t)}
              className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-500 hover:border-purple-300 hover:text-purple-600 transition-colors"
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 提交**

```bash
git add src/pages/WelcomePage.tsx
git commit -m "feat(pages): 创建 WelcomePage 欢迎页组件"
```

---

## Task 12: 创建 WorkflowDetailPage 并重写 App.tsx 路由

**Files:**
- Create: `src/pages/WorkflowDetailPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: 创建 WorkflowDetailPage**

```tsx
// 工作流详情页 - 主工作区

import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkflowStore } from '../../stores/workflowStore';
import { getWorkflows, getWorkflowDetail } from '../../services/api';
import { StageTimeline } from '../../components/workflow/StageTimeline';
import { StageWorkspace } from '../../components/workflow/StageWorkspace';

export const WorkflowDetailPage: React.FC = () => {
  const { workflowId } = useParams<{ workflowId: string }>();
  const navigate = useNavigate();
  const {
    setCurrentWorkflow,
    setWorkflows,
    workflows,
    currentWorkflow,
  } = useWorkflowStore();

  useEffect(() => {
    if (workflows.length === 0) {
      getWorkflows().then(setWorkflows);
    }
  }, []);

  useEffect(() => {
    if (workflowId) {
      getWorkflowDetail(workflowId).then(setCurrentWorkflow);
    }
    return () => {
      setCurrentWorkflow(null);
    };
  }, [workflowId]);

  if (!currentWorkflow) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <StageTimeline />
      <StageWorkspace />
    </>
  );
};
```

- [ ] **Step 2: 重写 App.tsx 路由**

完整替换 `src/App.tsx`：

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { WelcomePage } from './pages/WelcomePage';
import { WorkflowDetailPage } from './pages/WorkflowDetailPage';
import { useWorkflowStore } from './stores/workflowStore';

function HomePageRedirect() {
  const { workflows } = useWorkflowStore();
  if (workflows.length > 0) {
    const latest = workflows.reduce((a, b) =>
      new Date(a.updated_at) > new Date(b.updated_at) ? a : b
    );
    return <Navigate to={`/workflow/${latest.workflow_id}`} replace />;
  }
  return <WelcomePage />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePageRedirect />} />
      <Route path="/workflow/:workflowId" element={<WorkflowDetailPage />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <AppRoutes />
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
```

- [ ] **Step 3: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS（可能有旧文件引用警告，下一步清理）

- [ ] **Step 4: 提交**

```bash
git add src/pages/WorkflowDetailPage.tsx src/App.tsx
git commit -m "feat: 创建 WorkflowDetailPage 并重写 App.tsx 路由"
```

---

## Task 13: 删除旧组件 + 清理

**Files:**
- Delete: `src/pages/HomePage.tsx`
- Delete: `src/components/workflow/WorkflowDetailView.tsx`
- Delete: `src/components/workflow/StageCard.tsx`
- Delete: `src/components/workflow/WorkflowList.tsx`

- [ ] **Step 1: 删除不再使用的旧文件**

```bash
rm src/pages/HomePage.tsx
rm src/components/workflow/WorkflowDetailView.tsx
rm src/components/workflow/StageCard.tsx
rm src/components/workflow/WorkflowList.tsx
```

- [ ] **Step 2: 运行 lint 确认无误**

Run: `npm run lint`
Expected: PASS

- [ ] **Step 3: 运行 build 确认编译通过**

Run: `npm run build`
Expected: BUILD SUCCESS（tsc + vite 构建均通过）

- [ ] **Step 4: 提交**

```bash
git add -A
git commit -m "refactor: 删除旧组件（HomePage、WorkflowDetailView、StageCard、WorkflowList）"
```

---

## Task 14: 端到端验证

**Files:** 无新文件

- [ ] **Step 1: 启动 dev server 并验证完整流程**

Run: `npm run dev`

验证以下流程：
1. 访问 `/` → 显示 WelcomePage（因为 mock 数据会被加载，可能直接跳转，可以先清空 store 测试）
2. 输入需求 → 点击「开始工作流」 → 跳转到 `/workflow/:id`
3. 页面左侧显示时间线，5 个阶段节点
4. 点击时间线阶段节点 → 右侧工作区切换
5. 产出物面板显示，可点击编辑/复制
6. 底部输入框可输入，Enter 发送消息
7. 点击 ≡ → 抽屉展开，显示工作流列表
8. 点击工作流 → 抽屉关闭，页面切换

- [ ] **Step 2: 运行 lint + build 最终确认**

Run: `npm run lint && npm run build`
Expected: 均通过

- [ ] **Step 3: 最终提交（如有遗留修复）**

```bash
git add -A
git commit -m "fix: 端到端验证后的最终修复"
```
