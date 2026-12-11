import { reminderGeneratorTool } from '../tools/reminderGeneratorTool.js';

export async function runReminderManager({ opportunity, profile }) {
  if (opportunity.eligibilityStatus !== 'Eligible') {
    return null;
  }
  if (profile.preferences?.autoGenerateReminders === false) {
    return null;
  }

  const reminder = await reminderGeneratorTool({ opportunity });
  return reminder;
}
