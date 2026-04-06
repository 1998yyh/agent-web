// API 服务

import type { Workflow, WorkflowDetail } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

// 如果后端还没好，先用模拟数据
const USE_MOCK = true;

// 模拟数据
const mockWorkflows: Workflow[] = [
  {
    workflow_id: 'wf_abc12345',
    user_request: '创建一个 Python 计算器项目',
    status: 'completed',
    current_stage: 'delivery',
    stages_completed: ['requirements', 'design', 'coding', 'testing', 'delivery'],
    created_at: '2026-04-06T10:00:00Z',
    updated_at: '2026-04-06T10:30:00Z',
    errors: [],
  },
  {
    workflow_id: 'wf_def67890',
    user_request: '创建待办事项应用',
    status: 'running',
    current_stage: 'coding',
    stages_completed: ['requirements', 'design'],
    created_at: '2026-04-06T11:00:00Z',
    updated_at: '2026-04-06T11:15:00Z',
    errors: [],
  },
];

const mockWorkflowDetail: WorkflowDetail = {
  ...mockWorkflows[0],
  stages: [
    {
      name: 'requirements',
      status: 'completed',
      output: '# 需求文档\n\n## 项目概述\n一个简单的 Python 计算器项目\n\n## 核心功能\n- 加法运算\n- 减法运算\n- 乘法运算\n- 除法运算\n\n## 用户故事\n- 作为用户，我希望输入两个数字进行计算\n- 作为用户，我希望看到计算结果',
      conversation: [],
      modified_by_user: false,
    },
    {
      name: 'design',
      status: 'completed',
      output: '# 技术设计文档\n\n## 技术选型\n- 语言：Python 3.10+\n- 框架：无第三方依赖\n- 测试：pytest\n\n## 目录结构\n```\ncalculator/\n├── main.py\n├── calculator.py\n├── tests/\n│   └── test_calculator.py\n└── README.md\n```\n\n## 核心模块\n- calculator.py: 计算器核心逻辑\n- main.py: CLI 入口',
      conversation: [],
      modified_by_user: false,
    },
    {
      name: 'coding',
      status: 'completed',
      output: '/calculator.py\n/main.py\n/tests/test_calculator.py',
      conversation: [],
      modified_by_user: false,
    },
    {
      name: 'testing',
      status: 'completed',
      output: '# 测试结果\n\n- 测试文件：test_calculator.py\n- 测试用例：8 个\n- 通过率：100%',
      conversation: [],
      modified_by_user: false,
    },
    {
      name: 'delivery',
      status: 'completed',
      output: '# 交付审查报告\n\n## 审查结果\n- ✓ 需求文档：已生成\n- ✓ 设计文档：已生成\n- ✓ 源代码：已生成\n- ✓ 测试结果：通过\n\n## 总体评价\n所有产物已审查完成，项目可以交付。',
      conversation: [],
      modified_by_user: false,
    },
  ],
  deliverables: {
    requirements: '# 需求文档',
    design: '# 技术设计文档',
    source_files: ['/calculator.py', '/main.py'],
    test_results: { passed: true },
    delivery_report: '# 交付审查报告',
  },
};

export async function getWorkflows(): Promise<Workflow[]> {
  if (USE_MOCK) {
    return new Promise(resolve => setTimeout(() => resolve(mockWorkflows), 100));
  }

  const response = await fetch(`${API_BASE_URL}/workflows`);
  if (!response.ok) throw new Error('Failed to fetch workflows');
  return response.json();
}

export async function getWorkflowDetail(workflowId: string): Promise<WorkflowDetail> {
  if (USE_MOCK) {
    return new Promise(resolve => setTimeout(() => resolve({
      ...mockWorkflowDetail,
      workflow_id: workflowId,
    }), 100));
  }

  const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}`);
  if (!response.ok) throw new Error('Failed to fetch workflow detail');
  return response.json();
}

export async function createWorkflow(userRequest: string): Promise<Workflow> {
  if (USE_MOCK) {
    const newWorkflow: Workflow = {
      workflow_id: `wf_${Date.now()}`,
      user_request: userRequest,
      status: 'running',
      current_stage: 'requirements',
      stages_completed: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      errors: [],
    };
    return new Promise(resolve => setTimeout(() => resolve(newWorkflow), 100));
  }

  const response = await fetch(`${API_BASE_URL}/workflows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_request: userRequest }),
  });
  if (!response.ok) throw new Error('Failed to create workflow');
  return response.json();
}

export async function resumeWorkflow(workflowId: string): Promise<Workflow> {
  const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/resume`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to resume workflow');
  return response.json();
}

export async function chatWithAgent(
  workflowId: string,
  stageName: string,
  message: string,
  context?: { selected_text?: string; file_path?: string }
) {
  const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/stages/${stageName}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, context }),
  });
  if (!response.ok) throw new Error('Failed to chat with agent');
  return response.json();
}

export async function updateStageOutput(
  workflowId: string,
  stageName: string,
  output: string
) {
  const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/stages/${stageName}/output`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ output }),
  });
  if (!response.ok) throw new Error('Failed to update stage output');
  return response.json();
}
