# DevAgent Web 页面重构设计文档

日期：2026-04-12

## 背景

当前页面存在以下问题：
- 首页左右两栏布局信息密度低，空间利用率差
- 点击工作流卡片只 console.log，没有实际跳转
- 详情页 5 个阶段卡片全部堆叠，信息过载，缺少视觉层次
- 整体视觉风格基础，缺少动画、过渡和统一视觉语言
- WorkflowPage 绕过 Zustand store 使用本地 state，数据流不一致

## 设计目标

打造 **时间线式 + 阶段聚焦** 的交互体验，类似 IDE 的工作区布局。核心是让用户每次只关注一个阶段，通过时间线掌控全局进度。

## 页面结构与路由

### 路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | WelcomePage | 无工作流时显示空状态 + 创建入口；有工作流时 302 到最近的工作流 |
| `/workflow/:workflowId` | WorkflowDetailPage | 主工作区：时间线 + 阶段对话 |

### 移除

- 不再保留独立的 Dashboard 列表页
- 工作流列表改为顶部导航栏中可折叠的侧边抽屉

### 组件层级

```
App
├── AppLayout（新增 - 全局布局壳）
│   ├── TopNavBar
│   │   ├── Logo + 应用名
│   │   ├── 当前工作流名称 + 状态徽章
│   │   └── ≡ 菜单按钮
│   ├── WorkflowDrawer（可折叠侧边栏）
│   │   ├── 头部：标题 + 新建按钮 + 搜索框
│   │   └── 工作流列表
│   └── 主内容区
│       ├── WelcomePage（空状态）
│       └── WorkflowDetailPage
│           ├── StageTimeline（左侧，220px 固定宽度）
│           └── StageWorkspace（右侧，占满剩余空间）
```

## TopNavBar 顶部导航栏

- 固定在页面顶部
- 左侧：≡ 按钮 + 「DevAgent」Logo + 分隔线 + 当前工作流名称
- 右侧：工作流状态徽章（进行中/已完成/失败）+ 工作流 ID
- 背景色 `bg-gray-900`，文字白色

## WorkflowDrawer 工作流抽屉

**触发**：点击 TopNavBar 的 ≡ 按钮

**布局**：从左侧滑出，宽度 280px，带半透明遮罩层

**头部区域**：
- 「工作流」标题 + 「+」新建按钮
- 搜索输入框

**列表区域**（可滚动）：
- 每个卡片显示：项目名称、状态徽章、当前阶段文字、进度条
- 当前选中项：紫色边框 + 浅紫背景
- 其他项：hover 浅灰背景
- 按更新时间倒序排列

**新建工作流**：
- 点击「+」→ 列表顶部展开内联输入框
- 输入需求后创建，自动切换到新工作流

**关闭方式**：再次点击 ≡ / 点击遮罩层 / 选择工作流后自动关闭

## StageTimeline 时间线组件

**位置**：WorkflowDetailPage 左侧，固定 220px 宽度

**内容**：
- 「阶段进度」小标题
- 5 个阶段节点纵向排列，竖线连接
- 每个节点：圆形图标 + 阶段名称 + Agent 名称

**节点样式**：

| 状态 | 图标 | 文字 | 背景 |
|------|------|------|------|
| 已完成 | 紫色实心圆 + ✓ | 正常色 | 无 |
| 进行中 | 紫色实心圆 + 发光阴影 + 脉冲动画 | 紫色加粗 | 浅紫高亮 |
| 等待 | 灰色空心圆 | 灰色 | 无 |
| 失败 | 红色实心圆 + ✗ | 红色 | 无 |

**交互**：
- 点击任意节点 → 右侧工作区切换到该阶段
- 当前阶段有脉冲动画

## StageWorkspace 工作区组件

**位置**：WorkflowDetailPage 右侧，占满剩余空间

### 上：阶段信息栏

- 左侧：阶段序号标签（`阶段 3/5`）+ 阶段名称 + Agent 状态描述
- 右侧：「上一阶段」「下一阶段」按钮，不可用时置灰
- 底部 1px 分隔线

### 中：可滚动内容区

**产出物面板**（始终可见）：
- 卡片样式，标题「产出物」+ 状态标签（生成中/已完成/已修改）+ 编辑/复制按钮
- 内容区用代码风格渲染（深色背景 + 等宽字体），支持滚动
- 生成中状态显示打字机效果（流式内容追加）
- 点击内容区进入编辑模式（切换为 textarea），保存/取消

**对话消息流**（产出物下方）：
- AI 消息：左对齐，紫色圆形头像，灰色气泡
- 用户消息：右对齐，蓝色圆形头像，紫色气泡
- 气泡最大宽度 80%，自动滚动到底部

### 下：输入区（固定）

- 圆角输入框（`bg-gray-50` 底色 + 圆角边框）+ 紫色发送按钮
- placeholder 动态显示当前 Agent 名称
- Enter 发送，Shift+Enter 换行
- 发送中显示 loading 状态

## WelcomePage 欢迎页

**触发条件**：用户无任何工作流时访问 `/`

**布局**：居中，最大宽度 600px

**内容**：
- DevAgent Logo（紫色圆角方块 + ⚡ 图标）
- 「欢迎使用 DevAgent」标题
- 副标题描述
- 创建表单卡片：textarea + 「开始工作流」按钮
- 底部 3 个模板建议标签（点击自动填入输入框）

**有工作流时**：访问 `/` 自动 302 跳转到最近的工作流

## 完整交互流程

```
用户打开应用
  ├─ 无工作流 → 显示 WelcomePage
  │     └─ 输入需求 → 点击「开始工作流」 → 创建 → 跳转到 /workflow/:id
  │
  └─ 有工作流 → 自动跳转到最近工作流的 /workflow/:id
        │
        ├─ 查看时间线 → 点击某阶段 → 右侧切换该阶段详情
        │
        ├─ 与 Agent 对话 → 输入消息 → 消息出现在对话流 → Agent 回复
        │
        ├─ 编辑产出物 → 点击产出物 → 编辑模式 → 保存/取消
        │
        ├─ 切换工作流 → ≡ → 抽屉 → 选择其他工作流 → 加载详情
        │
        └─ 新建工作流 → ≡ → 抽屉 → + → 输入需求 → 自动跳转
```

### 状态流转

- 阶段自动推进时，时间线节点颜色实时变化
- 当前阶段完成后自动弹出「下一阶段」提示，用户确认后切换
- 产出物在「生成中」状态显示流式内容（打字机效果）

## 需修改的现有文件

| 文件 | 变更 |
|------|------|
| `src/App.tsx` | 引入 AppLayout，调整路由结构 |
| `src/pages/HomePage.tsx` | 重写为 WelcomePage |
| `src/pages/WorkflowPage.tsx` | 重写为 WorkflowDetailPage，修复 store 使用不一致 |
| `src/components/workflow/WorkflowDetailView.tsx` | 重构为 StageWorkspace |
| `src/components/workflow/StageCard.tsx` | 移除（功能拆分到 StageTimeline + StageWorkspace） |
| `src/components/workflow/WorkflowList.tsx` | 移除（功能合并到 WorkflowDrawer） |
| `src/stores/workflowStore.ts` | 增加 currentStageId 状态，统一数据流 |

## 新增组件

| 组件 | 说明 |
|------|------|
| `src/components/layout/AppLayout.tsx` | 全局布局壳（TopNavBar + Drawer + 内容区） |
| `src/components/layout/TopNavBar.tsx` | 顶部导航栏 |
| `src/components/layout/WorkflowDrawer.tsx` | 工作流抽屉侧边栏 |
| `src/components/workflow/StageTimeline.tsx` | 左侧时间线 |
| `src/components/workflow/StageWorkspace.tsx` | 右侧工作区（产出物 + 对话 + 输入） |
| `src/components/workflow/OutputPanel.tsx` | 产出物面板（含编辑模式） |
| `src/components/workflow/ChatMessageList.tsx` | 对话消息列表 |
