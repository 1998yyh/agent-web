# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 常用命令

```bash
npm run dev        # 启动开发服务器 http://localhost:5173
npm run build      # 先 TypeScript 类型检查 (tsc -b)，再 Vite 生产构建
npm run lint       # 运行 ESLint（typescript-eslint, react-hooks, react-refresh）
npm run preview    # 本地预览生产构建产物
```

目前未配置测试框架。

## 架构概览

**多智能体工作流管线前端** — React SPA，用于可视化和控制 5 阶段 AI Agent 管线（需求分析 → 技术设计 → 代码生成 → 测试执行 → 交付评审）。

### 技术栈

- React 19 + TypeScript 6，Vite 8，Tailwind CSS 4
- Zustand 5 状态管理
- react-router-dom 7 路由（2 个路由：`/` 和 `/workflow/:workflowId`）
- `@tanstack/react-query` 已安装但尚未使用，页面目前用 `useState` + `useEffect` 获取数据

### 关键路径

- `src/services/api.ts` — API 层，通过 `USE_MOCK` 开关控制（当前为 `true`；真实 API 地址 `http://localhost:8000/api`）
- `src/stores/workflowStore.ts` — Zustand store：工作流列表、当前工作流、阶段状态变更
- `src/types/index.ts` — 领域类型（`Workflow`, `WorkflowStage`, `WorkflowDetail`, `ChatMessage`, `AgentEvent`）及 `STAGES` 常量
- `src/components/ui/` — 通用 UI 基础组件（Badge, Button, Card, ChatInput, ProgressBar）
- `src/components/workflow/` — 业务组件（WorkflowList, StageCard, WorkflowDetailView）
- `src/pages/` — 路由级页面组件（HomePage, WorkflowPage）

### 数据流

页面获取数据 → 传递给工作流组件 → 阶段卡片支持与 Agent 对话和编辑输出。Zustand store 管理共享状态，但 `WorkflowPage` 目前绕过 store 使用了本地 state。

### 后端 API 接口

- `GET/POST /api/workflows` — 列出/创建工作流
- `GET /api/workflows/:id` — 获取工作流详情
- `POST /api/workflows/:id/resume` — 恢复工作流
- `POST /api/workflows/:id/stages/:stage/chat` — 与阶段 Agent 对话
- `PATCH /api/workflows/:id/stages/:stage/output` — 更新阶段输出

## 开发约定

- 所有界面文本和 Mock 数据使用中文（zh-CN）
- TypeScript 严格模式，启用 `noUnusedLocals` 和 `noUnusedParameters`
- ESLint flat config，配置文件 `eslint.config.js`
- Tailwind CSS 通过 PostCSS 引入（`@tailwindcss/postcss`）
