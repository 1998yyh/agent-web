// 产出物面板组件

import React, { useState } from 'react';
import type { WorkflowStage } from '../../types';

interface OutputPanelProps {
  stage: WorkflowStage;
  onSave: (output: string) => void;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({ stage, onSave }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(stage.output);

  const statusLabel = stage.status === 'running' ? '生成中'
    : stage.status === 'completed' ? '已完成'
    : stage.modified_by_user ? '已修改'
    : '等待中';

  const statusColor = stage.status === 'running' ? 'bg-blue-100 text-blue-700'
    : stage.status === 'completed' ? 'bg-green-100 text-green-700'
    : stage.modified_by_user ? 'bg-yellow-100 text-yellow-700'
    : 'bg-gray-100 text-gray-500';

  const handleSave = () => {
    onSave(draft);
    setEditing(false);
  };

  const handleCancel = () => {
    setDraft(stage.output);
    setEditing(false);
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
      {/* 标题栏 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-700">产出物</span>
          <span className={`text-[10px] px-2 py-0.5 rounded ${statusColor}`}>
            {statusLabel}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          {!editing && (
            <button
              onClick={() => { setDraft(stage.output); setEditing(true); }}
              className="hover:text-gray-600 transition-colors"
            >
              编辑
            </button>
          )}
          <button
            onClick={() => navigator.clipboard.writeText(stage.output)}
            className="hover:text-gray-600 transition-colors"
          >
            复制
          </button>
        </div>
      </div>

      {/* 内容区 */}
      {editing ? (
        <div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="w-full p-3 bg-gray-900 text-gray-200 rounded-lg text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
            rows={10}
          />
          <div className="flex justify-end gap-2 mt-2">
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 text-xs bg-purple-600 text-white rounded-md hover:bg-purple-700"
            >
              保存
            </button>
          </div>
        </div>
      ) : (
        <pre className="p-3 bg-gray-900 text-gray-200 rounded-lg text-sm font-mono overflow-x-auto whitespace-pre-wrap max-h-64 overflow-y-auto">
          {stage.output || '暂无内容'}
        </pre>
      )}
    </div>
  );
};
