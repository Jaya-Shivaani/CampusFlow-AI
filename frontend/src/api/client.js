const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  const contentType = res.headers.get('content-type') || '';

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    if (contentType.includes('application/json')) {
      const errData = await res.json();
      message = errData.error || message;
    }
    throw new Error(message);
  }

  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res;
}

export const api = {
  getHealth: () => request('/health'),
  getDashboard: () => request('/dashboard'),
  getDemoScenarios: () => request('/demo/scenarios'),
  runDemoScenario: (scenarioId) =>
    request(`/demo/run/${scenarioId}`, { method: 'POST' }),
  ingestText: (text, sourceLabel) =>
    request('/agent/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sourceLabel }),
    }),
  ingestPdf: (file) => {
    const formData = new FormData();
    formData.append('pdf', file);
    return request('/agent/ingest', {
      method: 'POST',
      body: formData,
    });
  },
  getRuns: () => request('/runs'),
  getRun: (id) => request(`/runs/${id}`),
  streamRun: (id, onUpdate, onError) => {
    const es = new EventSource(`${API_BASE}/runs/${id}/stream`);
    es.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        onUpdate(data);
      } catch {
        // ignore parse errors
      }
    };
    es.onerror = (err) => {
      if (onError) onError(err);
    };
    return () => es.close();
  },
  getOpportunities: (status = 'All') =>
    request(`/opportunities?eligibilityStatus=${encodeURIComponent(status)}`),
  updateOpportunity: (id, payload) =>
    request(`/opportunities/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getTrackerCsvUrl: () => `${API_BASE}/tracker/csv`,
  getReminders: () => request('/reminders'),
  updateReminder: (id, status) =>
    request(`/reminders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }),
  getReminderIcsUrl: (id) => `${API_BASE}/reminders/${id}/ics`,
  getProfile: () => request('/profile'),
  updateProfile: (payload) =>
    request('/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getApprovals: () => request('/approvals'),
  decideApproval: (id, decision, note = '') =>
    request(`/approvals/${id}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision, note }),
    }),
};
