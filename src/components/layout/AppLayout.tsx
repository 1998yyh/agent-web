// 全局布局壳组件

import React from 'react';
import { TopNavBar } from './TopNavBar';
import { WorkflowDrawer } from './WorkflowDrawer';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopNavBar />
      <WorkflowDrawer />
      <div className="flex-1 flex overflow-hidden">
        {children}
      </div>
    </div>
  );
};
