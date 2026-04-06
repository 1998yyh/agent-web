// 工作流详情组件

import React, { useState } from 'react';
import { StageCard } from './StageCard';
import { ProgressBar } from '../ui/ProgressBar';
import { Button } from '../ui/Button';
import { STAGES, type WorkflowDetail, type ChatMessage } from '../../types';
import { useWorkflowStore } from '../../stores/workflowStore';

interface WorkflowDetailProps {
  workflow: WorkflowDetail;
  onBack: () => void;
  onResume?: () => void;
}

export const WorkflowDetailView: React.FC<WorkflowDetailProps> = ({
  workflow,
  onBack,
  onResume,
}) => {
  const [expandedStage, setExpandedStage] = useState<string | null>('requirements');
  const [sendingStage, setSendingStage] = useState<string | null>(null);

  const { addChatMessage } = useWorkflowStore();

  const progress = (workflow.stages_completed.length / STAGES.length) * 100;

  const handleSendMessage = async (stageName: string, message: string) => {
    setSendingStage(stageName);

    // 添加用户消息
    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(stageName as any, userMessage);

    // 模拟 Agent 响应 (实际应该调用 API)
    setTimeout(() => {
      const agentMessage: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'agent',
        content: `收到你的请求："${message}"\n\n我正在处理中...`,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(stageName as any, agentMessage);
      setSendingStage(null);
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回列表
        </Button>
        <div className="flex items-center gap-2">
          {workflow.status === 'running' && onResume && (
            <Button onClick={onResume} variant="primary">
              继续执行
            </Button>
          )}
        </div>
      </div>

      {/* 工作流信息 */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {workflow.workflow_id}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {workflow.user_request}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 mb-1">
              {workflow.status === 'completed' ? '已完成' : '进行中'}
            </div>
            <div className="text-xs text-gray-400">
              {new Date(workflow.created_at).toLocaleString('zh-CN')}
            </div>
          </div>
        </div>

        <ProgressBar
          value={progress}
          showLabel
          label="整体进度"
        />
      </div>

      {/* 阶段卡片 */}
      <div className="space-y-4">
        {STAGES.map((stageConfig) => {
          const stage = workflow.stages.find(s => s.name === stageConfig.name);
          if (!stage) return null;

          return (
            <StageCard
              key={stageConfig.name}
              stage={stage}
              config={stageConfig}
              isExpanded={expandedStage === stageConfig.name}
              onToggle={() => setExpandedStage(expandedStage === stageConfig.name ? null : stageConfig.name)}
              onSendMessage={(message) => handleSendMessage(stageConfig.name, message)}
              isSending={sendingStage === stageConfig.name}
            />
          );
        })}
      </div>
    </div>
  );
};
