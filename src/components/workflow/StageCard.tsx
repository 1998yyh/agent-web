// 阶段卡片组件

import React from 'react';
import { Card, CardHeader, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ChatInput } from '../ui/ChatInput';
import type { WorkflowStage, StageConfig } from '../../types';

interface StageCardProps {
  stage: WorkflowStage;
  config: StageConfig;
  isExpanded: boolean;
  onToggle: () => void;
  onSendMessage: (message: string) => void;
  isSending: boolean;
}

export const StageCard: React.FC<StageCardProps> = ({
  stage,
  config,
  isExpanded,
  onToggle,
  onSendMessage,
  isSending,
}) => {
  const getStatusBadge = (status: WorkflowStage['status']) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">已完成</Badge>;
      case 'running':
        return <Badge variant="info">进行中</Badge>;
      case 'modified':
        return <Badge variant="warning">已修改</Badge>;
      case 'pending':
        return <Badge>等待中</Badge>;
      default:
        return <Badge>未知</Badge>;
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gray-50 dark:bg-gray-800/50">
        <div
          className="flex items-center justify-between cursor-pointer"
          onClick={onToggle}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-semibold text-sm">
              {config.name[0].toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {config.label}
              </h3>
              <p className="text-xs text-gray-500">{config.agentName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(stage.status)}
            <svg
              className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-4">
          {/* 输出内容 */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                产出物
              </h4>
              {stage.modified_by_user && (
                <Badge variant="warning">用户已修改</Badge>
              )}
            </div>
            <pre className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg text-sm text-gray-800 dark:text-gray-200 overflow-x-auto whitespace-pre-wrap max-h-64 overflow-y-auto">
              {stage.output || '暂无内容'}
            </pre>
          </div>

          {/* 对话历史 */}
          {stage.conversation.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                对话历史
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {stage.conversation.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-2 rounded-lg text-sm ${
                      msg.role === 'user'
                        ? 'bg-purple-100 dark:bg-purple-900/30 ml-8'
                        : 'bg-gray-100 dark:bg-gray-800 mr-8'
                    }`}
                  >
                    <p className="text-gray-800 dark:text-gray-200">{msg.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 聊天输入 */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              与 {config.agentName} 对话
            </h4>
            <ChatInput
              onSend={onSendMessage}
              placeholder={`向 ${config.agentName} 提问或请求修改...`}
              loading={isSending}
            />
          </div>
        </CardContent>
      )}
    </Card>
  );
};
