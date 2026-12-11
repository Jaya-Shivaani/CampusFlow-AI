import {
  LayoutDashboard,
  Inbox,
  Cpu,
  Briefcase,
  KanbanSquare,
  Bell,
  UserCheck,
  ScrollText,
  ShieldAlert,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inbox', label: 'Placement Inbox', icon: Inbox },
  { id: 'workspace', label: 'Agent Workspace', icon: Cpu },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'tracker', label: 'Application Tracker', icon: KanbanSquare },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'profile', label: 'Student Profile', icon: UserCheck },
  { id: 'logs', label: 'Activity Logs', icon: ScrollText },
];

export default function Sidebar({
  activePage,
  onNavigate,
  pendingApprovalsCount = 0,
  health,
}) {
  return (
    <aside className="w-64 shrink-0 bg-[#0B132B] text-slate-100 flex flex-col border-r border-slate-800/80 min-h-screen">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-600/30 ring-1 ring-white/15">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-6 h-6 text-white"
            aria-label="CampusFlow AI Logo"
          >
            {/* Graduation cap + autonomous flow node */}
            <path
              d="M12 3L2 8.2L12 13.4L22 8.2L12 3Z"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6 10.6V15.4C6 17.1 8.7 19 12 19C15.3 19 18 17.1 18 15.4V10.6"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20.5 9.2V15.5"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <circle cx="20.5" cy="17" r="1.4" fill="currentColor" />
          </svg>
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-white">CampusFlow AI</h1>
          <p className="text-[11px] text-blue-300/80 font-medium">Autonomous Placement Agent</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md shadow-blue-900/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.id === 'workspace' && pendingApprovalsCount > 0 && (
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {pendingApprovalsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* System Health Footer */}
      <div className="p-4 border-t border-slate-800/80 bg-[#070D1F]">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-slate-400 font-medium">Agent Engine</span>
          <span className="flex items-center gap-1.5 font-medium text-emerald-400">
            <span
              className={`w-2 h-2 rounded-full ${
                health?.ok ? 'bg-emerald-400' : 'bg-rose-400'
              }`}
            />
            {health?.ok ? 'Online' : 'Offline'}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400">Gemini AI</span>
          {health?.geminiConfigured ? (
            <span className="text-blue-300 font-medium">Ready</span>
          ) : (
            <span className="flex items-center gap-1 text-amber-400 font-medium">
              <ShieldAlert className="w-3.5 h-3.5" /> Key Missing
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
