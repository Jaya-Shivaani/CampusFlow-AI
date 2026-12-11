import { useEffect, useState } from 'react';
import { Save, Plus, X, Brain } from 'lucide-react';
import { api } from '../api/client';

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api.getProfile().then(setProfile);
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const updated = await api.updateProfile(profile);
      setProfile(updated);
      setSavedMsg('Profile & agent memory saved to MongoDB.');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!profile.skills.includes(trimmed)) {
      setProfile({ ...profile, skills: [...profile.skills, trimmed] });
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter((s) => s !== skill),
    });
  };

  if (!profile) {
    return <div className="p-8 text-sm text-slate-500">Loading student profile...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Student Profile & Agent Memory</h2>
        <p className="text-sm text-slate-500 mt-1">
          CampusFlow AI uses this persistent profile to evaluate eligibility and personalize
          applications.
        </p>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">College</label>
            <input
              type="text"
              value={profile.college}
              onChange={(e) => setProfile({ ...profile, college: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Degree & Branch</label>
            <input
              type="text"
              value={`${profile.degree} — ${profile.branch}`}
              onChange={(e) => {
                const [deg, ...rest] = e.target.value.split('—');
                setProfile({
                  ...profile,
                  degree: (deg || '').trim(),
                  branch: rest.join('—').trim() || profile.branch,
                });
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Current CGPA (0 - 10)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              value={profile.cgpa}
              onChange={(e) => setProfile({ ...profile, cgpa: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Graduation Year</label>
            <input
              type="number"
              value={profile.graduationYear}
              onChange={(e) =>
                setProfile({ ...profile, graduationYear: parseInt(e.target.value, 10) || 2026 })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>

        {/* Skills */}
        <div className="text-xs">
          <label className="block font-semibold text-slate-700 mb-2">Technical Skills</label>
          <div className="flex flex-wrap gap-2 mb-3">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 font-medium"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="hover:text-rose-600 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-md">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add a skill (e.g. TypeScript, Docker)..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <button
              type="button"
              onClick={addSkill}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* Resume Summary */}
        <div className="text-xs">
          <label className="block font-semibold text-slate-700 mb-1">
            Resume Summary (Used for Email Personalization)
          </label>
          <textarea
            rows={3}
            value={profile.resumeSummary}
            onChange={(e) => setProfile({ ...profile, resumeSummary: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer hover:opacity-95 disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile & Memory'}
        </button>
      </form>

      {/* Feedback & Memory Log */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-4 h-4 text-purple-600" />
          <h3 className="text-sm font-bold text-slate-900">Agent Memory & Feedback History</h3>
        </div>
        {!profile.feedbackHistory?.length ? (
          <p className="text-xs text-slate-400">No feedback recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {profile.feedbackHistory.slice(0, 10).map((f, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-900">{f.opportunityTitle}</span>
                  <p className="text-slate-600 mt-0.5">{f.note}</p>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(f.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
