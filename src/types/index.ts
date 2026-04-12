// 工作流相关类型

export interface Workflow {
  workflow_id: string;
  user_request: string;
  status: 'running' | 'completed' | 'failed';
  current_stage: string;
  stages_completed: string[];
  created_at: string;
  updated_at: string;
  errors: string[];
}

export interface WorkflowStage {
  name: StageName;
  status: 'pending' | 'running' | 'completed' | 'modified' | 'failed';
  output: string;
  conversation: ChatMessage[];
  modified_by_user: boolean;
  last_modified_at?: string;
}

export type StageName = 'requirements' | 'design' | 'coding' | 'testing' | 'delivery';

export interface StageConfig {
  name: StageName;
  label: string;
  agentName: string;
  description: string;
}

export const STAGES: StageConfig[] = [
  { name: 'requirements', label: '需求分析', agentName: 'RequirementsAgent', description: '从用户需求生成结构化需求文档' },
  { name: 'design', label: '技术方案', agentName: 'DesignAgent', description: '根据需求生成技术设计文档' },
  { name: 'coding', label: 'AI 编码', agentName: 'CodingAgent', description: '根据设计文档实现代码' },
  { name: 'testing', label: '测试生成', agentName: 'TestingAgent', description: '生成并执行测试用例' },
  { name: 'delivery', label: '交付审查', agentName: 'DeliveryAgent', description: '最终审查与打包' },
];

// 聊天消息类型
export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: string;
  context?: {
    selected_text?: string;
    file_path?: string;
    line_number?: number;
  };
  changes?: {
    type: 'update_doc' | 'update_code' | 'regenerate';
    file_path?: string;
  };
}

// Agent 事件类型 (WebSocket)
export interface AgentEvent {
  event_type: string;
  session_id: string;
  timestamp?: string;
  data: Record<string, unknown>;
}

export interface WorkflowDetail extends Workflow {
  stages: WorkflowStage[];
  deliverables: {
    requirements?: string;
    design?: string;
    source_files?: string[];
    test_results?: Record<string, unknown>;
    delivery_report?: string;
  };
}
