import { useEffect, useState } from 'react';
import { Calendar, Download, CheckCircle2, BellOff, ExternalLink } from 'lucide-react';
import { api } from '../api/client';

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.getReminders();
      setReminders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    const updated = await api.updateReminder(id, status);
    setReminders((prev) => prev.map((r) => (r._id === id ? updated : r)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Application Reminders</h2>
        <p className="text-sm text-slate-500 mt-1">
          Automated deadline alerts with downloadable .ICS calendar invites.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading reminders...</p>
      ) : reminders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No reminders scheduled yet. Eligible opportunities automatically generate reminders.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reminders.map((rem) => (
            <div
              key={rem._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      rem.status === 'Active'
                        ? 'bg-blue-50 text-blue-700'
                        : rem.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {rem.status}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-purple-600" />
                    Due: {new Date(rem.dueDate).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{rem.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{rem.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <a
                  href={api.getReminderIcsUrl(rem._id)}
                  download
                  className="px-3 py-1.5 rounded-xl bg-[#0B132B] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Download .ICS
                </a>
                {rem.googleCalendarUrl && (
                  <a
                    href={rem.googleCalendarUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Add to Google Calendar
                  </a>
                )}
                {rem.status === 'Active' && (
                  <>
                    <button
                      onClick={() => updateStatus(rem._id, 'Completed')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </button>
                    <button
                      onClick={() => updateStatus(rem._id, 'Dismissed')}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <BellOff className="w-3.5 h-3.5" /> Dismiss
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
