import { useEffect, useState } from 'react';
import { Check, X, ShieldCheck, RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import ExecutionTimeline from '../components/ExecutionTimeline';

export default function AgentWorkspacePage({ activeRunId, onSelectRun }) {
  const [runs, setRuns] = useState([]);
  const [selectedRun, setSelectedRun] = useState(null);
  const [approvals, setApprovals] = useState([]);
  const [noteById, setNoteById] = useState({});
  const [decidingId, setDecidingId] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);

  const loadData = async () => {
    const [allRuns, allApprovals] = await Promise.all([
      api.getRuns(),
      api.getApprovals(),
    ]);
    setRuns(allRuns);
    setApprovals(allApprovals);

    const targetId = activeRunId || allRuns[0]?._id;
    if (targetId) {
      const found = allRuns.find((r) => r._id === targetId) || allRuns[0];
      setSelectedRun(found);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeRunId]);

  useEffect(() => {
    if (!selectedRun?._id) return;
    const unsub = api.streamRun(selectedRun._id, (updated) => {
      setSelectedRun(updated);
      if (updated.status !== 'running') {
        api.getApprovals().then(setApprovals).catch(() => {});
      }
    });
    return unsub;
  }, [selectedRun?._id]);

  const handleDecision = async (approvalId, decision) => {
    try {
      setDecidingId(approvalId);
      const res = await api.decideApproval(approvalId, decision, noteById[approvalId] || '');
      if (res?.deliveryReceipt) {
        setLastReceipt(res.deliveryReceipt);
      }
      await loadData();
    } finally {
      setDecidingId(null);
    }
  };

  const pendingApprovals = approvals.filter((a) => a.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Agent Workspace</h2>
          <p className="text-sm text-slate-500 mt-1">
            Inspect the agent&apos;s Observe → Remember loop and approve or reject gated actions.
          </p>
        </div>
        <button
          onClick={loadData}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {/* Human-in-the-Loop Approval Queue */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-amber-500" />
          <h3 className="text-sm font-bold text-slate-900">
            Human Approval Queue ({pendingApprovals.length} pending)
          </h3>
        </div>

        {lastReceipt && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong>Email Dispatched ({lastReceipt.transportMode}):</strong> Sent to{' '}
              <code>{lastReceipt.to}</code> (Message-ID: <code>{lastReceipt.messageId}</code>)
            </div>
            {lastReceipt.previewUrl && (
              <a
                href={lastReceipt.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-500"
              >
                View Sent Email
              </a>
            )}
          </div>
        )}

        {pendingApprovals.length === 0 ? (
          <p className="text-xs text-slate-400">
            No pending approvals. All external communications and manual reviews are up to date.
          </p>
        ) : (
          <div className="space-y-4">
            {pendingApprovals.map((item) => (
              <div
                key={item._id}
                className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 uppercase">
                      {item.actionType.replace(/_/g, ' ')}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{item.title}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{item.description}</p>
                  </div>
                </div>

                {item.proposedPayload?.subject && (
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1.5">
                    <p>
                      <strong className="text-slate-700">To:</strong>{' '}
                      {item.proposedPayload.recipientHint}
                    </p>
                    <p>
                      <strong className="text-slate-700">Subject:</strong>{' '}
                      {item.proposedPayload.subject}
                    </p>
                    <p className="whitespace-pre-line text-slate-600 pt-1 border-t border-slate-100">
                      {item.proposedPayload.body}
                    </p>
                  </div>
                )}

                {item.proposedPayload?.missingInformation?.length > 0 && (
                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                    <strong>Missing Info Flagged:</strong>{' '}
                    {item.proposedPayload.missingInformation.join(', ')}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Optional feedback note for agent memory..."
                    value={noteById[item._id] || ''}
                    onChange={(e) =>
                      setNoteById((prev) => ({ ...prev, [item._id]: e.target.value }))
                    }
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  <button
                    onClick={() => handleDecision(item._id, 'approved')}
                    disabled={decidingId === item._id}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    onClick={() => handleDecision(item._id, 'rejected')}
                    disabled={decidingId === item._id}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Run Selector + Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2 h-fit">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Execution Runs
          </h3>
          {runs.length === 0 ? (
            <p className="text-xs text-slate-400">No runs yet.</p>
          ) : (
            runs.slice(0, 12).map((r) => (
              <button
                key={r._id}
                onClick={() => {
                  setSelectedRun(r);
                  onSelectRun(r._id);
                }}
                className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  selectedRun?._id === r._id
                    ? 'bg-blue-50 border-blue-300 text-blue-900'
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-700'
                }`}
              >
                <p className="font-semibold truncate">{r.sourceLabel}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{r.status}</p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-3">
          <ExecutionTimeline run={selectedRun} />
        </div>
      </div>
    </div>
  );
}
