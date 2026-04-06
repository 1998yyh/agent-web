// 工作流列表组件

import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import type { Workflow } from '../../types';
import { format } from 'date-fns';

interface WorkflowListProps {
  workflows: Workflow[];
  onSelect: (workflow: Workflow) => void;
}

export const WorkflowList: React.FC<WorkflowListProps> = ({ workflows, onSelect }) => {
  const getStatusBadge = (status: Workflow['status']) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">已完成</Badge>;
      case 'running':
        return <Badge variant="info">进行中</Badge>;
      case 'failed':
        return <Badge variant="error">失败</Badge>;
      default:
        return <Badge>未知</Badge>;
    }
  };

  const getStageProgress = (stagesCompleted: string[]) => {
    const totalStages = 5;
    return Math.round((stagesCompleted.length / totalStages) * 100);
  };

  if (workflows.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <p>暂无工作流</p>
        <p className="text-sm mt-2">创建一个新工作流开始使用</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {workflows.map((workflow) => (
        <Card
          key={workflow.workflow_id}
          onClick={() => onSelect(workflow)}
          className="cursor-pointer hover:shadow-md transition-shadow"
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">{workflow.workflow_id}</CardTitle>
              {getStatusBadge(workflow.status)}
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {workflow.user_request}
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>进度</span>
                <span>{getStageProgress(workflow.stages_completed)}%</span>
              </div>
              <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-purple-500 transition-all duration-300"
                  style={{ width: `${getStageProgress(workflow.stages_completed)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-gray-400">
                <span>
                  已完成：{workflow.stages_completed.length}/5 阶段
                </span>
                <span>
                  {format(new Date(workflow.created_at), 'yyyy-MM-dd HH:mm')}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
