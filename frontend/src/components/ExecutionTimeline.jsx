import {
  CheckCircle2,
  Loader2,
  AlertTriangle,
  XCircle,
  SkipForward,
  Clock,
  Wrench,
  BrainCircuit,
} from 'lucide-react';

const AGENT_PHASES = [
  'Observe',
  'Understand',
  'Plan',
  'Select Tool',
  'Execute',
  'Verify',
  'Remember',
];

function StepIcon({ status }) {
  if (status === 'completed') return <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />;
  if (status === 'running') return <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />;
  if (status === 'awaiting_approval') return <Clock className="w-5 h-5 text-amber-500 shrink-0" />;
  if (status === 'failed') return <XCircle className="w-5 h-5 text-rose-500 shrink-0" />;
  if (status === 'skipped') return <SkipForward className="w-5 h-5 text-slate-400 shrink-0" />;
  return <CheckCircle2 className="w-5 h-5 text-slate-300 shrink-0" />;
}

export default function ExecutionTimeline({ run }) {
  if (!run) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
        <BrainCircuit className="w-10 h-10 mx-auto mb-3 text-slate-300" />
        <p className="text-sm font-medium text-slate-700">No active agent execution selected</p>
        <p className="text-xs text-slate-400 mt-1">
          Submit a placement notification or run a demo scenario to observe live tool execution.
        </p>
      </div>
    );
  }

  const isRunning = run.status === 'running';
  const currentPhaseIdx = AGENT_PHASES.indexOf(run.currentPhase);

  return (
    <div className="space-y-5">
      {/* Cognitive Loop Strip */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-600">
                Autonomous Agent Loop
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  run.status === 'completed'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : run.status === 'awaiting_approval'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : run.status === 'halted_ineligible'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : run.status === 'failed'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                {run.status.replace('_', ' ')}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">{run.sourceLabel}</h3>
          </div>

          {run.currentTool && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-medium">
              <Wrench className="w-3.5 h-3.5 text-blue-600" />
              <span>Tool: {run.currentTool}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {AGENT_PHASES.map((phase, idx) => {
            const active = phase === run.currentPhase && isRunning;
            const passed = !isRunning ? idx <= Math.max(currentPhaseIdx, 6) : idx < currentPhaseIdx;
            return (
              <div
                key={phase}
                className={`px-2 py-2 rounded-lg text-center text-[11px] font-semibold transition-all border ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : passed
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-50 text-slate-400 border-slate-200'
                }`}
              >
                {phase}
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Step-by-Step Execution Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-bold text-slate-900">Real-Time Execution Timeline</h4>
          <span className="text-xs text-slate-400">
            {run.steps?.length || 0} step(s) recorded
          </span>
        </div>

        {run.errorMessage && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-sm">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Execution Error</p>
              <p className="text-xs mt-0.5">{run.errorMessage}</p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {(run.steps || []).map((step, i) => (
            <div
              key={step._id || i}
              className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition-colors"
            >
              <StepIcon status={step.status} />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-medium text-slate-700">
                      {step.agentModule}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium">
                      {step.toolUsed}
                    </span>
                    {step.durationMs > 0 && <span>{step.durationMs}ms</span>}
                  </div>
                </div>
                {step.message && (
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{step.message}</p>
                )}
                {step.error && (
                  <p className="text-xs text-rose-600 mt-1 font-medium">Error: {step.error}</p>
                )}
              </div>
            </div>
          ))}

          {isRunning && (
            <div className="flex items-center gap-3 p-3.5 rounded-xl border border-blue-100 bg-blue-50/50 text-blue-700 text-xs font-medium">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Agent is executing next step...</span>
            </div>
          )}
        </div>

        {run.agentDecision && (
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-slate-900 to-[#0B132B] text-white">
            <p className="text-[11px] uppercase tracking-wider text-blue-300 font-semibold">
              Agent Final Decision
            </p>
            <p className="text-sm mt-1 leading-relaxed">{run.agentDecision}</p>
          </div>
        )}
      </div>

      {/* Extracted Information Preview */}
      {run.extractedSummary && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h4 className="text-sm font-bold text-slate-900 mb-3">Extracted Placement Details</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block">Company</span>
              <span className="font-semibold text-slate-900 text-sm">
                {run.extractedSummary.companyName}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block">Role</span>
              <span className="font-semibold text-slate-900 text-sm">
                {run.extractedSummary.jobRole}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block">Minimum CGPA</span>
              <span className="font-semibold text-slate-900 text-sm">
                {run.extractedSummary.cgpaRequirement ?? 'Not Specified'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block">Graduation Year</span>
              <span className="font-semibold text-slate-900 text-sm">
                {run.extractedSummary.graduationYear ?? 'Not Specified'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block">Deadline</span>
              <span className="font-semibold text-slate-900 text-sm">
                {run.extractedSummary.deadlineText || 'Not Specified'}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 block">Compensation</span>
              <span className="font-semibold text-slate-900 text-sm">
                {run.extractedSummary.compensation || 'Not Specified'}
              </span>
            </div>
          </div>
          {run.extractedSummary.missingInformation?.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <span className="font-semibold">Missing / Ambiguous Fields: </span>
              {run.extractedSummary.missingInformation.join(', ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
