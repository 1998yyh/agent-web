// 首页/Dashboard 组件

import React, { useState, useEffect } from 'react';
import { WorkflowList } from '../components/workflow/WorkflowList';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { useWorkflowStore } from '../stores/workflowStore';
import { getWorkflows, createWorkflow } from '../services/api';
import type { Workflow } from '../types';

export const HomePage: React.FC = () => {
  const { workflows, setWorkflows, addWorkflow } = useWorkflowStore();
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newRequest, setNewRequest] = useState('');

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      setLoading(true);
      const data = await getWorkflows();
      setWorkflows(data);
    } catch (error) {
      console.error('Failed to load workflows:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkflow = async () => {
    if (!newRequest.trim()) return;

    setCreating(true);
    try {
      const workflow = await createWorkflow(newRequest.trim());
      addWorkflow(workflow);
      setNewRequest('');
    } catch (error) {
      console.error('Failed to create workflow:', error);
    } finally {
      setCreating(false);
    }
  };

  const handleSelectWorkflow = (workflow: Workflow) => {
    // 这里应该导航到详情页
    console.log('Selected workflow:', workflow);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* 头部 */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            DevAgent Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            多 Agent 软件开发系统 - 工作流管理
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：创建工作流 */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardContent className="p-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  创建新工作流
                </h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      项目需求
                    </label>
                    <textarea
                      value={newRequest}
                      onChange={(e) => setNewRequest(e.target.value)}
                      placeholder="描述你想要创建的项目，例如：创建一个 Python 计算器项目"
                      rows={4}
                      className="w-full px-3 py-2 text-sm text-gray-900 dark:text-gray-100 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <Button
                    onClick={handleCreateWorkflow}
                    loading={creating}
                    className="w-full"
                  >
                    开始工作流
                  </Button>
                </div>

                {/* 统计信息 */}
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {workflows.length}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">总工作流</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {workflows.filter(w => w.status === 'completed').length}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">已完成</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：工作流列表 */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              工作流列表
            </h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
              </div>
            ) : (
              <WorkflowList workflows={workflows} onSelect={handleSelectWorkflow} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
