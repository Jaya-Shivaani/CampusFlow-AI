import { useEffect, useState } from 'react';
import { ScrollText, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { api } from '../api/client';

export default function ActivityLogsPage() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getRuns()
      .then(setRuns)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Activity & Execution Logs</h2>
        <p className="text-sm text-slate-500 mt-1">
          Complete persistent audit trail of every agent decision, tool call, and human approval.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading execution logs...</p>
      ) : runs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No execution logs recorded yet.
        </div>
      ) : (
        <div className="space-y-4">
          {runs.map((run) => (
            <div
              key={run._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ScrollText className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">{run.sourceLabel}</h3>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                    {run.status}
                  </span>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(run.createdAt).toLocaleString()} • {run.timeSavedMinutes} min saved
                </span>
              </div>

              {run.agentDecision && (
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {run.agentDecision}
                </p>
              )}

              <div className="space-y-1.5">
                {(run.steps || []).map((step, i) => (
                  <div
                    key={step._id || i}
                    className="flex items-start gap-2 text-xs text-slate-600 py-1 border-b border-slate-50 last:border-0"
                  >
                    {step.status === 'failed' ? (
                      <XCircle className="w-3.5 h-3.5 text-rose-500 mt-0.5 shrink-0" />
                    ) : step.status === 'awaiting_approval' ? (
                      <Clock className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                    )}
                    <div className="flex-1">
                      <span className="font-semibold text-slate-800">{step.title}</span>{' '}
                      <span className="text-slate-400">[{step.toolUsed}]</span>
                      {step.message && <span className="text-slate-600"> — {step.message}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
