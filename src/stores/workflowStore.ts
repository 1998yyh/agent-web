// 工作流状态管理 Store

import { create } from 'zustand';
import type { Workflow, WorkflowDetail, StageName, ChatMessage } from '../types';

interface WorkflowState {
  // 工作流列表
  workflows: Workflow[];
  // 当前选中的工作流
  currentWorkflow: WorkflowDetail | null;
  // 加载状态
  loading: boolean;
  // 错误信息
  error: string | null;
  // 当前活跃阶段
  currentStageId: StageName | null;
  // 侧边栏抽屉状态
  drawerOpen: boolean;
  // 搜索关键词
  searchQuery: string;

  // Actions
  setWorkflows: (workflows: Workflow[]) => void;
  setCurrentWorkflow: (workflow: WorkflowDetail | null) => void;
  addWorkflow: (workflow: Workflow) => void;
  updateWorkflow: (workflowId: string, updates: Partial<Workflow>) => void;

  // 阶段相关操作
  updateStageOutput: (stageName: StageName, output: string) => void;
  addChatMessage: (stageName: StageName, message: ChatMessage) => void;
  setStageStatus: (stageName: StageName, status: 'pending' | 'running' | 'completed' | 'modified') => void;

  setCurrentStageId: (stageId: StageName) => void;
  setDrawerOpen: (open: boolean) => void;
  toggleDrawer: () => void;
  setSearchQuery: (query: string) => void;

  // 清除
  clearError: () => void;
  clearCurrentWorkflow: () => void;
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  workflows: [],
  currentWorkflow: null,
  loading: false,
  error: null,
  currentStageId: null,
  drawerOpen: false,
  searchQuery: '',

  setWorkflows: (workflows) => set({ workflows }),

  setCurrentWorkflow: (workflow) => set({
    currentWorkflow: workflow,
    currentStageId: workflow
      ? (workflow.stages.find(s => s.status === 'running')?.name ??
         workflow.stages.find(s => s.status === 'pending')?.name ??
         workflow.stages[0]?.name ??
         null)
      : null,
  }),

  addWorkflow: (workflow) => set((state) => ({
    workflows: [workflow, ...state.workflows]
  })),

  updateWorkflow: (workflowId, updates) => set((state) => ({
    workflows: state.workflows.map(w =>
      w.workflow_id === workflowId ? { ...w, ...updates } : w
    ),
    currentWorkflow: state.currentWorkflow?.workflow_id === workflowId
      ? { ...state.currentWorkflow, ...updates } as WorkflowDetail
      : state.currentWorkflow,
  })),

  updateStageOutput: (stageName, output) => set((state) => {
    if (!state.currentWorkflow) return state;

    const updatedStages = state.currentWorkflow.stages.map(stage =>
      stage.name === stageName
        ? { ...stage, output, modified_by_user: true, last_modified_at: new Date().toISOString() }
        : stage
    );

    // 同时更新 deliverables
    const deliverableKey = stageName === 'requirements' ? 'requirements'
      : stageName === 'design' ? 'design'
      : stageName === 'coding' ? 'source_files'
      : stageName === 'testing' ? 'test_results'
      : 'delivery_report';

    const updatedDeliverables = {
      ...state.currentWorkflow.deliverables,
      [deliverableKey]: stageName === 'coding'
        ? output.split('\n').filter(line => line.startsWith('/'))
        : output,
    };

    return {
      currentWorkflow: {
        ...state.currentWorkflow,
        stages: updatedStages,
        deliverables: updatedDeliverables,
      },
    };
  }),

  addChatMessage: (stageName, message) => set((state) => {
    if (!state.currentWorkflow) return state;

    const updatedStages = state.currentWorkflow.stages.map(stage =>
      stage.name === stageName
        ? { ...stage, conversation: [...stage.conversation, message] }
        : stage
    );

    return {
      currentWorkflow: {
        ...state.currentWorkflow,
        stages: updatedStages,
      },
    };
  }),

  setStageStatus: (stageName, status) => set((state) => {
    if (!state.currentWorkflow) return state;

    const updatedStages = state.currentWorkflow.stages.map(stage =>
      stage.name === stageName ? { ...stage, status } : stage
    );

    return {
      currentWorkflow: {
        ...state.currentWorkflow,
        stages: updatedStages,
      },
    };
  }),

  setCurrentStageId: (stageId) => set({ currentStageId: stageId }),
  setDrawerOpen: (open) => set({ drawerOpen: open }),
  toggleDrawer: () => set((state) => ({ drawerOpen: !state.drawerOpen })),
  setSearchQuery: (query) => set({ searchQuery: query }),

  clearError: () => set({ error: null }),

  clearCurrentWorkflow: () => set({ currentWorkflow: null }),
}));
