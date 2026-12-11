import { useEffect, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { api } from '../api/client';

const TRACKER_STATUSES = [
  'Discovered',
  'Ready to Apply',
  'Applied',
  'Interview',
  'Ineligible',
  'Needs Review',
  'Rejected',
];

export default function TrackerPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getOpportunities('All');
      setOpportunities(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, trackerStatus) => {
    const updated = await api.updateOpportunity(id, { trackerStatus });
    setOpportunities((prev) => prev.map((o) => (o._id === id ? updated : o)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Application Tracker</h2>
          <p className="text-sm text-slate-500 mt-1">
            Persistent MongoDB tracker synced automatically with CSV export.
          </p>
        </div>
        <a
          href={api.getTrackerCsvUrl()}
          download="campusflow-placement-tracker.csv"
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold flex items-center gap-2 shadow-sm hover:opacity-95"
        >
          <Download className="w-4 h-4" /> Export CSV Tracker
        </a>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-slate-500">Loading tracker...</div>
        ) : opportunities.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No tracked applications yet. Process a notification in Placement Inbox.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3 font-semibold">Company</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Eligibility</th>
                  <th className="px-4 py-3 font-semibold">CGPA Req</th>
                  <th className="px-4 py-3 font-semibold">Deadline</th>
                  <th className="px-4 py-3 font-semibold">Tracker Status</th>
                  <th className="px-4 py-3 font-semibold">Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {opportunities.map((opp) => (
                  <tr key={opp._id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5 font-bold text-slate-900">{opp.companyName}</td>
                    <td className="px-4 py-3.5 text-slate-700">{opp.jobRole}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          opp.eligibilityStatus === 'Eligible'
                            ? 'bg-emerald-50 text-emerald-700'
                            : opp.eligibilityStatus === 'Not Eligible'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-purple-50 text-purple-700'
                        }`}
                      >
                        {opp.eligibilityStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {opp.cgpaRequirement ?? 'Not Specified'}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {opp.deadlineText || 'Not Specified'}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={opp.trackerStatus}
                        onChange={(e) => handleStatusChange(opp._id, e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      >
                        {TRACKER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      {opp.applicationLink ? (
                        <a
                          href={opp.applicationLink}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 hover:underline inline-flex items-center gap-1 font-medium"
                        >
                          Open <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
