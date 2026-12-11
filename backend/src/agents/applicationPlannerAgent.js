import { Type } from '@google/genai';
import { getGeminiClient, getGeminiModel } from '../config/gemini.js';
import { applicationTrackerTool } from '../tools/applicationTrackerTool.js';
import { emailDraftGeneratorTool } from '../tools/emailDraftGeneratorTool.js';

const checklistSchema = {
  type: Type.OBJECT,
  properties: {
    checklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          task: { type: Type.STRING },
          category: { type: Type.STRING },
        },
        required: ['task', 'category'],
      },
    },
  },
  required: ['checklist'],
};

export async function generateTailoredChecklist({ extracted, profile, evaluation }) {
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const prompt = `Create a 5-step actionable application checklist for a student applying to:
Company: ${extracted.companyName}
Role: ${extracted.jobRole}
Deadline: ${extracted.deadlineText}
Application Link: ${extracted.applicationLink || 'Placement Portal'}
Missing Skills to brush up: ${(evaluation.missingSkills || []).join(', ') || 'None'}
Student Skills: ${(profile.skills || []).join(', ')}

Return JSON with "checklist", an array of 5 concise items with "task" and "category" (e.g. "Resume", "Preparation", "Portal", "Verification").`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: checklistSchema,
      temperature: 0.3,
    },
  });

  const parsed = JSON.parse(response.text);
  return (parsed.checklist || []).map((item) => ({
    task: item.task,
    category: item.category || 'Preparation',
    completed: false,
  }));
}

export async function runApplicationPlanner({
  extracted,
  rawText,
  sourceType,
  sourceFileName,
  profile,
  evaluation,
  runId,
}) {
  let checklist = [];
  let trackerStatus = 'Discovered';

  if (evaluation.eligibilityStatus === 'Eligible') {
    checklist = await generateTailoredChecklist({ extracted, profile, evaluation });
    trackerStatus = 'Ready to Apply';
  } else if (evaluation.eligibilityStatus === 'Not Eligible') {
    trackerStatus = 'Ineligible';
  } else {
    trackerStatus = 'Needs Review';
  }

  const parsedDeadline = extracted.deadlineISO ? new Date(extracted.deadlineISO) : null;
  const validDeadline =
    parsedDeadline && !Number.isNaN(parsedDeadline.getTime()) ? parsedDeadline : null;

  const trackerResult = await applicationTrackerTool({
    opportunityData: {
      companyName: extracted.companyName,
      jobRole: extracted.jobRole,
      requiredSkills: extracted.requiredSkills,
      matchedSkills: evaluation.matchedSkills,
      missingSkills: evaluation.missingSkills,
      eligibilityCriteria: extracted.eligibilityCriteria,
      cgpaRequirement: extracted.cgpaRequirement,
      graduationYear: extracted.graduationYear,
      applicationDeadline: validDeadline,
      deadlineText: extracted.deadlineText,
      applicationLink: extracted.applicationLink,
      location: extracted.location,
      compensation: extracted.compensation,
      jobDescription: extracted.jobDescription,
      rawNotificationText: rawText,
      sourceType,
      sourceFileName: sourceFileName || '',
      eligibilityStatus: evaluation.eligibilityStatus,
      eligibilityReasoning: evaluation.eligibilityReasoning,
      missingInformation: extracted.missingInformation || [],
      confidenceScore: evaluation.confidenceScore,
      trackerStatus,
      checklist,
      latestRunId: runId,
    },
  });

  let emailDraft = null;
  if (
    evaluation.eligibilityStatus === 'Eligible' &&
    profile.preferences?.autoDraftEmails !== false
  ) {
    emailDraft = await emailDraftGeneratorTool({
      opportunity: { ...trackerResult.opportunity.toObject(), contactEmail: extracted.contactEmail },
      profile,
    });
    trackerResult.opportunity.emailDraft = emailDraft;
    await trackerResult.opportunity.save();
  }

  return {
    opportunity: trackerResult.opportunity,
    csvPath: trackerResult.csvPath,
    totalTrackedRecords: trackerResult.totalTrackedRecords,
    checklist,
    emailDraft,
  };
}
