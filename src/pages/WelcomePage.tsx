// 欢迎页组件 - 空状态首页

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWorkflowStore } from '../../stores/workflowStore';
import { createWorkflow } from '../../services/api';

const TEMPLATES = [
  '📝 待办事项应用',
  '🌐 RESTful API 服务',
  '🤖 CLI 命令行工具',
];

export const WelcomePage: React.FC = () => {
  const [request, setRequest] = useState('');
  const [creating, setCreating] = useState(false);
  const { addWorkflow } = useWorkflowStore();
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!request.trim()) return;
    setCreating(true);
    try {
      const workflow = await createWorkflow(request.trim());
      addWorkflow(workflow);
      navigate(`/workflow/${workflow.workflow_id}`);
    } catch (error) {
      console.error('Failed to create workflow:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleTemplateClick = (template: string) => {
    setRequest(template.replace(/^[^\s]+\s/, ''));
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-[600px] w-full text-center">
        {/* Logo */}
        <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 text-3xl">
          ⚡
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          欢迎使用 DevAgent
        </h2>
        <p className="text-gray-500 text-sm mb-8">
          描述你的项目需求，AI Agent 团队将协作完成从需求分析到交付的全流程
        </p>

        {/* 创建表单 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 text-left">
          <div className="text-sm font-semibold text-gray-800 mb-3">
            创建新项目
          </div>
          <textarea
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="描述你想要创建的项目，例如：创建一个 Python 计算器项目..."
            rows={4}
            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl resize-none bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
          <div className="flex justify-end mt-3">
            <button
              onClick={handleCreate}
              disabled={creating || !request.trim()}
              className="px-5 py-2 text-sm font-medium bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 transition-colors"
            >
              {creating ? '创建中...' : '开始工作流'}
            </button>
          </div>
        </div>

        {/* 模板建议 */}
        <div className="flex gap-3 justify-center mt-6">
          {TEMPLATES.map((t) => (
            <button
              key={t}
              onClick={() => handleTemplateClick(t)}
              className="bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs text-gray-500 hover:border-purple-300 hover:text-purple-600 transition-colors"
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
