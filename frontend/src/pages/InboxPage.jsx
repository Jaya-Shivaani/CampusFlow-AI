import { useEffect, useState } from 'react';
import { UploadCloud, FileText, Play, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../api/client';
import ExecutionTimeline from '../components/ExecutionTimeline';

export default function InboxPage({ activeRunId, onRunStarted }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [liveRun, setLiveRun] = useState(null);

  useEffect(() => {
    api.getDemoScenarios().then(setScenarios).catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeRunId) return;
    const unsubscribe = api.streamRun(
      activeRunId,
      (runData) => setLiveRun(runData),
      () => {}
    );
    return unsubscribe;
  }, [activeRunId]);

  const handleSubmitText = async (e) => {
    e.preventDefault();
    setError('');
    if (!text.trim() || text.trim().length < 25) {
      setError('Please paste a placement notification (at least 25 characters).');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.ingestText(text, 'Pasted Placement Notification');
      onRunStarted(res.runId);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitPdf = async (e) => {
    e.preventDefault();
    setError('');
    if (!file) {
      setError('Please select a PDF file to upload.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.ingestPdf(file);
      onRunStarted(res.runId);
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunDemo = async (scenarioId) => {
    setError('');
    try {
      setSubmitting(true);
      const res = await api.runDemoScenario(scenarioId);
      onRunStarted(res.runId);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Placement Inbox</h2>
        <p className="text-sm text-slate-500 mt-1">
          Upload a placement PDF, paste a WhatsApp/email notice, or launch a synthetic scenario to
          watch the autonomous agent execute.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-rose-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Paste Text Form */}
        <form
          onSubmit={handleSubmitText}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-blue-600" />
              <h3 className="text-sm font-bold text-slate-900">Paste Placement Notification</h3>
            </div>
            <textarea
              rows={7}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste placement email, WhatsApp announcement, or job description here..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-95 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-opacity cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {submitting ? 'Starting Agent...' : 'Run CampusFlow Agent'}
          </button>
        </form>

        {/* PDF Upload + Demo Scenarios */}
        <div className="space-y-5">
          <form
            onSubmit={handleSubmitPdf}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2">
              <UploadCloud className="w-4 h-4 text-purple-600" />
              <h3 className="text-sm font-bold text-slate-900">Upload Placement PDF</h3>
            </div>
            <label className="block border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-5 text-center cursor-pointer transition-colors bg-slate-50/50">
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <UploadCloud className="w-7 h-7 mx-auto text-slate-400 mb-2" />
              <p className="text-xs font-semibold text-slate-700">
                {file ? file.name : 'Click to select a placement PDF (max 10MB)'}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Parsed with pdf-parse & analyzed by Gemini
              </p>
            </label>
            <button
              type="submit"
              disabled={submitting || !file}
              className="w-full py-2 px-4 rounded-xl bg-[#0B132B] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              Upload & Execute Agent
            </button>
          </form>

          {/* Quick Demo Buttons */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Quick Demo Scenarios</h3>
            <div className="space-y-2">
              {scenarios.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleRunDemo(s.id)}
                  disabled={submitting}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 text-left transition-colors cursor-pointer disabled:opacity-60"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{s.label}</p>
                    <p className="text-[11px] text-slate-500">Expected: {s.expectedOutcome}</p>
                  </div>
                  <Play className="w-4 h-4 text-blue-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Execution Visualization */}
      <div>
        <h3 className="text-sm font-bold text-slate-900 mb-3">Live Agent Execution Stream</h3>
        <ExecutionTimeline run={liveRun} />
      </div>
    </div>
  );
}
