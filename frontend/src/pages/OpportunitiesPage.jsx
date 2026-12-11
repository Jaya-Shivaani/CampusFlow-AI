import { useEffect, useState } from 'react';
import { ExternalLink, CheckSquare, Square, Mail, Sparkles } from 'lucide-react';
import { api } from '../api/client';

const FILTERS = ['All', 'Eligible', 'Not Eligible', 'Needs Manual Review'];

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = async (statusFilter = filter) => {
    setLoading(true);
    try {
      const data = await api.getOpportunities(statusFilter);
      setOpportunities(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const toggleChecklist = async (oppId, itemId, current) => {
    const updated = await api.updateOpportunity(oppId, {
      checklistItemId: itemId,
      completed: !current,
    });
    setOpportunities((prev) => prev.map((o) => (o._id === oppId ? updated : o)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Placement Opportunities</h2>
          <p className="text-sm text-slate-500 mt-1">
            AI-evaluated opportunities with eligibility reasoning, skill match, and checklists.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                filter === f
                  ? 'bg-[#0B132B] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading opportunities...</p>
      ) : opportunities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No opportunities found for &ldquo;{filter}&rdquo;.
        </div>
      ) : (
        <div className="space-y-4">
          {opportunities.map((opp) => (
            <div
              key={opp._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{opp.companyName}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        opp.eligibilityStatus === 'Eligible'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : opp.eligibilityStatus === 'Not Eligible'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}
                    >
                      {opp.eligibilityStatus}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                      Tracker: {opp.trackerStatus}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-blue-600 mt-0.5">{opp.jobRole}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {opp.location} • {opp.compensation} • Deadline: {opp.deadlineText || 'Not specified'}
                  </p>
                </div>

                {opp.applicationLink && (
                  <a
                    href={opp.applicationLink}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    Portal Link <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* AI Reasoning */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900 inline-flex items-center gap-1 mr-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" /> Agent Reasoning:
                </span>
                {opp.eligibilityReasoning}
              </div>

              {/* Skills */}
              {opp.requiredSkills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {opp.requiredSkills.map((skill) => {
                    const matched = opp.matchedSkills?.includes(skill);
                    return (
                      <span
                        key={skill}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                          matched
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {skill} {matched ? '✓' : ''}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Checklist */}
              {opp.checklist?.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Application Checklist
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {opp.checklist.map((item) => (
                      <button
                        key={item._id}
                        onClick={() => toggleChecklist(opp._id, item._id, item.completed)}
                        className="flex items-center gap-2 text-left p-2 rounded-lg hover:bg-slate-50 text-xs cursor-pointer"
                      >
                        {item.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                        <span className={item.completed ? 'line-through text-slate-400' : 'text-slate-700'}>
                          {item.task}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Email Draft Status */}
              {opp.emailDraft?.approvalStatus && opp.emailDraft.approvalStatus !== 'not_generated' && (
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    Email Draft: <strong>{opp.emailDraft.subject}</strong>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md font-semibold ${
                      opp.emailDraft.approvalStatus === 'approved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : opp.emailDraft.approvalStatus === 'rejected'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {opp.emailDraft.approvalStatus.replace('_', ' ')}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
