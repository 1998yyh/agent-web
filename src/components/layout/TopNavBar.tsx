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
