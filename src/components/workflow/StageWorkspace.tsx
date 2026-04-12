// 阶段工作区组件 - 右侧主区域

import React from 'react';
import { STAGES, type WorkflowStage } from '../../types';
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
