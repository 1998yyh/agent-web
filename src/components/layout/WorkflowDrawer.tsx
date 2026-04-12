// 工作流抽屉侧边栏组件

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useWorkflowStore } from '../../stores/workflowStore';
import { createWorkflow } from '../../services/api';
import { Badge } from '../ui/Badge';

export const WorkflowDrawer: React.FC = () => {
  const {
    workflows,
    drawerOpen,
    searchQuery,
    setDrawerOpen,
    setSearchQuery,
    addWorkflow,
  } = useWorkflowStore();

  const navigate = useNavigate();
  const location = useLocation();
  const [creating, setCreating] = useState(false);
  const [newRequest, setNewRequest] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const filtered = workflows.filter(w =>
    w.user_request.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelect = (workflowId: string) => {
    if (location.pathname !== `/workflow/${workflowId}`) {
      navigate(`/workflow/${workflowId}`);
    }
    setDrawerOpen(false);
  };

  const handleCreate = async () => {
    if (!newRequest.trim()) return;
    setCreating(true);
    try {
      const workflow = await createWorkflow(newRequest.trim());
      addWorkflow(workflow);
      setNewRequest('');
      setShowNewForm(false);
      setDrawerOpen(false);
      navigate(`/workflow/${workflow.workflow_id}`);
    } catch (error) {
      console.error('Failed to create workflow:', error);
    } finally {
      setCreating(false);
    }
  };

  if (!drawerOpen) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={() => setDrawerOpen(false)}
      />

      {/* 抽屉 */}
      <div className="fixed left-0 top-14 bottom-0 w-[280px] bg-white border-r border-gray-200 z-50 flex flex-col shadow-xl">
        {/* 头部 */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold text-gray-900">工作流</span>
            <button
              onClick={() => setShowNewForm(!showNewForm)}
              className="w-6 h-6 rounded-md bg-purple-600 text-white flex items-center justify-center text-lg leading-none hover:bg-purple-700 transition-colors"
            >
              +
            </button>
          </div>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索工作流..."
            className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-1 focus:ring-purple-500"
          />
        </div>

        {/* 内联新建表单 */}
        {showNewForm && (
          <div className="p-4 border-b border-gray-200 bg-purple-50">
            <textarea
              value={newRequest}
              onChange={(e) => setNewRequest(e.target.value)}
              placeholder="描述项目需求..."
              rows={3}
              className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <div className="flex justify-end mt-2 gap-2">
              <button
                onClick={() => { setShowNewForm(false); setNewRequest(''); }}
                className="px-3 py-1 text-xs text-gray-500 hover:text-gray-700"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                disabled={creating || !newRequest.trim()}
                className="px-3 py-1 text-xs bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:opacity-50"
              >
                {creating ? '创建中...' : '创建'}
              </button>
            </div>
          </div>
        )}

        {/* 工作流列表 */}
        <div className="flex-1 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs">
              {searchQuery ? '没有匹配的工作流' : '暂无工作流'}
            </div>
          ) : (
            filtered.map((wf) => {
              const isActive = location.pathname === `/workflow/${wf.workflow_id}`;
              const stageLabel = wf.current_stage === 'requirements' ? '需求分析'
                : wf.current_stage === 'design' ? '技术方案'
                : wf.current_stage === 'coding' ? 'AI 编码'
                : wf.current_stage === 'testing' ? '测试生成'
                : '交付审查';

              return (
                <div
                  key={wf.workflow_id}
                  onClick={() => handleSelect(wf.workflow_id)}
                  className={`p-3 rounded-xl mb-1 cursor-pointer transition-colors border ${
                    isActive
                      ? 'bg-purple-50 border-purple-400'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-medium truncate max-w-[160px] ${
                      isActive ? 'text-gray-900' : 'text-gray-700'
                    }`}>
                      {wf.user_request}
                    </span>
                    {wf.status === 'completed' && <Badge variant="success">已完成</Badge>}
                    {wf.status === 'running' && <Badge variant="info">进行中</Badge>}
                    {wf.status === 'failed' && <Badge variant="error">失败</Badge>}
                  </div>
                  <div className="text-[10px] text-gray-400 mb-2">
                    {stageLabel} · {wf.stages_completed.length}/5
                  </div>
                  <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        wf.status === 'failed' ? 'bg-red-400' : 'bg-purple-500'
                      }`}
                      style={{ width: `${(wf.stages_completed.length / 5) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
};
