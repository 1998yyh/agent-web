// 工作流详情页 - 主工作区

import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useWorkflowStore } from '../../stores/workflowStore';
import { getWorkflows, getWorkflowDetail } from '../../services/api';
import { StageTimeline } from '../../components/workflow/StageTimeline';
import { StageWorkspace } from '../../components/workflow/StageWorkspace';

export const WorkflowDetailPage: React.FC = () => {
  const { workflowId } = useParams<{ workflowId: string }>();
  const {
    setCurrentWorkflow,
    setWorkflows,
    workflows,
    currentWorkflow,
  } = useWorkflowStore();

  useEffect(() => {
    if (workflows.length === 0) {
      getWorkflows().then(setWorkflows);
    }
  }, [workflows.length, setWorkflows]);

  useEffect(() => {
    if (workflowId) {
      getWorkflowDetail(workflowId).then(setCurrentWorkflow);
    }
    return () => {
      setCurrentWorkflow(null);
    };
  }, [workflowId, setCurrentWorkflow]);

  if (!currentWorkflow) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <StageTimeline />
      <StageWorkspace />
    </>
  );
};
