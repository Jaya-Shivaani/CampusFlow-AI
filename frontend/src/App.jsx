import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import InboxPage from './pages/InboxPage';
import AgentWorkspacePage from './pages/AgentWorkspacePage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import TrackerPage from './pages/TrackerPage';
import RemindersPage from './pages/RemindersPage';
import ProfilePage from './pages/ProfilePage';
import ActivityLogsPage from './pages/ActivityLogsPage';
import { api } from './api/client';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [activeRunId, setActiveRunId] = useState(null);
  const [health, setHealth] = useState(null);
  const [pendingApprovalsCount, setPendingApprovalsCount] = useState(0);

  const refreshMeta = async () => {
    try {
      const [h, approvals] = await Promise.all([api.getHealth(), api.getApprovals()]);
      setHealth(h);
      setPendingApprovalsCount(approvals.filter((a) => a.status === 'pending').length);
    } catch {
      setHealth({ ok: false, geminiConfigured: false });
    }
  };

  useEffect(() => {
    refreshMeta();
    const timer = setInterval(refreshMeta, 15000);
    return () => clearInterval(timer);
  }, [activePage]);

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={setActivePage}
            onRunStarted={(id) => setActiveRunId(id)}
          />
        );
      case 'inbox':
        return (
          <InboxPage
            activeRunId={activeRunId}
            onRunStarted={(id) => setActiveRunId(id)}
          />
        );
      case 'workspace':
        return (
          <AgentWorkspacePage
            activeRunId={activeRunId}
            onSelectRun={(id) => setActiveRunId(id)}
          />
        );
      case 'opportunities':
        return <OpportunitiesPage />;
      case 'tracker':
        return <TrackerPage />;
      case 'reminders':
        return <RemindersPage />;
      case 'profile':
        return <ProfilePage />;
      case 'logs':
        return <ActivityLogsPage />;
      default:
        return <DashboardPage onNavigate={setActivePage} onRunStarted={setActiveRunId} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        pendingApprovalsCount={pendingApprovalsCount}
        health={health}
      />
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">{renderPage()}</div>
      </main>
    </div>
  );
}
