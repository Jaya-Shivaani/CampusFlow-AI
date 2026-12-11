import { useEffect, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Zap,
  ArrowRight,
  Play,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../api/client';

export default function DashboardPage({ onNavigate, onRunStarted }) {
  const [data, setData] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [launchingId, setLaunchingId] = useState(null);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const [dash, scens] = await Promise.all([
        api.getDashboard(),
        api.getDemoScenarios(),
      ]);
      setData(dash);
      setScenarios(scens);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleLaunchDemo = async (scenarioId) => {
    try {
      setLaunchingId(scenarioId);
      const res = await api.runDemoScenario(scenarioId);
      onRunStarted(res.runId);
      onNavigate('inbox');
    } catch (err) {
      setError(err.message);
    } finally {
      setLaunchingId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-sm text-slate-500 animate-pulse">
        Loading CampusFlow AI dashboard...
      </div>
    );
  }

  if (error) {
    const isBackendDown = error.includes('500') || error.includes('Failed to fetch');
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm space-y-2">
        <p className="font-bold">Failed to load dashboard: {error}</p>
        {isBackendDown && (
          <p className="text-xs text-rose-700 leading-relaxed">
            The backend server on <code className="px-1.5 py-0.5 bg-rose-100 rounded">http://localhost:5000</code> is not responding.
            Ensure MongoDB is running (<code className="px-1.5 py-0.5 bg-rose-100 rounded">Start-Service MongoDB</code> in an Admin PowerShell),
            <code className="px-1.5 py-0.5 bg-rose-100 rounded">backend/.env</code> is created from <code className="px-1.5 py-0.5 bg-rose-100 rounded">.env.example</code>,
            and <code className="px-1.5 py-0.5 bg-rose-100 rounded">npm run dev</code> is running inside <code className="px-1.5 py-0.5 bg-rose-100 rounded">backend/</code>.
          </p>
        )}
      </div>
    );
  }

  const { kpis, eligibilityBreakdown, trackerBreakdown, recentRuns, profileSummary } = data;

  const statCards = [
    {
      label: 'Total Opportunities',
      value: kpis.totalOpportunities,
      sub: `${kpis.reviewCount} needing manual review`,
      icon: Briefcase,
      color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Eligible Roles',
      value: kpis.eligibleCount,
      sub: `${kpis.ineligibleCount} filtered out automatically`,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-emerald-600',
    },
    {
      label: 'Pending Approvals',
      value: kpis.pendingApprovals,
      sub: 'Human-in-the-loop safety gate',
      icon: ShieldAlert,
      color: 'from-amber-500 to-amber-600',
    },
    {
      label: 'Est. Time Saved',
      value: `${kpis.totalTimeSavedMinutes} min`,
      sub: 'Automated parsing & tracking',
      icon: Zap,
      color: 'from-purple-500 to-purple-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0B132B] via-[#131F42] to-[#1E1B4B] rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30 mb-2">
            Autopilot Placement Agent • {profileSummary.name} (CGPA {profileSummary.cgpa} •{' '}
            {profileSummary.graduationYear} Batch)
          </span>
          <h2 className="text-2xl font-bold tracking-tight">Placement Command Center</h2>
          <p className="text-sm text-slate-300 mt-1">
            Autonomous extraction, eligibility verification, CSV tracking, .ICS reminders, and
            approval-gated email drafting.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('inbox')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-md shadow-blue-900/40"
          >
            Process Notification <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-sm`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-3">{card.value}</p>
              <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Eligibility Classification</h3>
          {kpis.totalOpportunities === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400">
              Run a placement notification below to visualize eligibility breakdown.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={eligibilityBreakdown.filter((d) => d.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {eligibilityBreakdown
                      .filter((d) => d.value > 0)
                      .map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex justify-center gap-5 mt-2 text-xs">
            {eligibilityBreakdown.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5 text-slate-600">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span>
                  {item.name}: <strong>{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Application Pipeline Status</h3>
          {trackerBreakdown.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-xs text-slate-400">
              No tracked applications yet.
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trackerBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Quick Hackathon Demo Launcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Demonstration Mode — Synthetic Placement Scenarios
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Test all 3 autonomous decision paths with real Gemini extraction & tool execution.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {scenarios.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-3"
            >
              <div>
                <span
                  className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold mb-2 ${
                    s.expectedOutcome === 'Eligible'
                      ? 'bg-emerald-100 text-emerald-700'
                      : s.expectedOutcome === 'Not Eligible'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  {s.expectedOutcome}
                </span>
                <h4 className="text-sm font-bold text-slate-900">{s.label}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{s.description}</p>
              </div>
              <button
                onClick={() => handleLaunchDemo(s.id)}
                disabled={launchingId === s.id}
                className="w-full py-2 px-3 rounded-xl bg-[#0B132B] hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                {launchingId === s.id ? 'Launching...' : 'Run Autonomous Agent'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Runs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-900">Recent Agent Executions</h3>
          <button
            onClick={() => onNavigate('logs')}
            className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            View all logs
          </button>
        </div>
        {recentRuns.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">No agent runs recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentRuns.map((run) => (
              <div
                key={run._id}
                className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{run.sourceLabel}</p>
                  <p className="text-slate-500 mt-0.5">
                    {run.agentDecision || `Phase: ${run.currentPhase}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(run.createdAt).toLocaleString()}
                  </span>
                  <button
                    onClick={() => {
                      onRunStarted(run._id);
                      onNavigate('workspace');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
