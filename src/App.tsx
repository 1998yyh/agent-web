import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { WelcomePage } from './pages/WelcomePage';
import { WorkflowDetailPage } from './pages/WorkflowDetailPage';
import { useWorkflowStore } from './stores/workflowStore';

function HomePageRedirect() {
  const { workflows } = useWorkflowStore();
  if (workflows.length > 0) {
    const latest = workflows.reduce((a, b) =>
      new Date(a.updated_at) > new Date(b.updated_at) ? a : b
    );
    return <Navigate to={`/workflow/${latest.workflow_id}`} replace />;
  }
  return <WelcomePage />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePageRedirect />} />
      <Route path="/workflow/:workflowId" element={<WorkflowDetailPage />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <AppRoutes />
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
