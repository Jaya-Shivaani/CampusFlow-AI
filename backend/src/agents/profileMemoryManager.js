import { StudentProfile } from '../models/StudentProfile.js';

export async function recordFeedbackInMemory({ opportunityTitle, decision, note }) {
  const profile = await StudentProfile.findOne().sort({ updatedAt: -1 });
  if (!profile) return null;

  profile.feedbackHistory.unshift({
    opportunityTitle,
    decision,
    note: note || '',
    timestamp: new Date(),
  });

  // Keep last 50 memory entries
  if (profile.feedbackHistory.length > 50) {
    profile.feedbackHistory = profile.feedbackHistory.slice(0, 50);
  }

  await profile.save();
  return profile;
}
