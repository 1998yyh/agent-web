// 阶段时间线组件

import React from 'react';
import { STAGES, type WorkflowStage } from '../../types';
import { useWorkflowStore } from '../../stores/workflowStore';

export const StageTimeline: React.FC = () => {
  const { currentWorkflow, currentStageId, setCurrentStageId } = useWorkflowStore();

  if (!currentWorkflow) return null;

  const stages = STAGES.map((config) => {
    const stage = currentWorkflow.stages.find(s => s.name === config.name);
    return { config, stage: stage as WorkflowStage | undefined };
  });

  return (
    <div className="w-[220px] border-r border-gray-200 bg-white p-4 flex-shrink-0">
      <div className="text-[11px] text-gray-400 uppercase tracking-wider mb-5">
        阶段进度
      </div>

      <div className="relative pl-6">
        {/* 竖线 - 已完成部分 */}
        <div className="absolute left-[9px] top-3 bottom-3 w-[2px] bg-gray-200" />
        {/* 竖线 - 紫色进度 */}
        {(() => {
          const completedCount = stages.filter(s => s.stage?.status === 'completed').length;
          if (completedCount > 0) {
            const height = `${(completedCount / stages.length) * 100}%`;
            return (
              <div
                className="absolute left-[9px] top-3 w-[2px] bg-purple-500"
                style={{ height }}
              />
            );
          }
          return null;
        })()}

        {stages.map(({ config, stage }) => {
          const isActive = currentStageId === config.name;
          const status = stage?.status ?? 'pending';

          return (
            <div
              key={config.name}
              onClick={() => setCurrentStageId(config.name)}
              className={`relative pb-6 cursor-pointer group last:pb-0 ${
                isActive ? 'bg-purple-50 -mx-2 px-2 rounded-lg' : ''
              }`}
            >
              {/* 节点圆圈 */}
              <div className="absolute left-[-24px] top-1">
                {status === 'completed' && (
                  <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                {status === 'running' && (
                  <div className="w-5 h-5 rounded-full bg-purple-500 animate-pulse-dot flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                )}
                {status === 'failed' && (
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                )}
                {(status === 'pending' || status === 'modified') && (
                  <div className={`w-5 h-5 rounded-full border-2 ${
                    status === 'modified'
                      ? 'border-yellow-400 bg-yellow-50'
                      : 'border-gray-300 bg-white'
                  }`} />
                )}
              </div>

              {/* 文字 */}
              <div>
                <div className={`text-[13px] font-semibold ${
                  isActive ? 'text-purple-600' :
                  status === 'completed' ? 'text-gray-900' :
                  status === 'failed' ? 'text-red-500' :
                  'text-gray-400'
                }`}>
                  {config.label}
                </div>
                <div className={`text-[11px] ${
                  isActive ? 'text-purple-400' : 'text-gray-400'
                }`}>
                  {config.agentName}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
