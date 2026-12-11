import { Type } from '@google/genai';
import { getGeminiClient, getGeminiModel } from '../config/gemini.js';

const extractionSchema = {
  type: Type.OBJECT,
  properties: {
    companyName: { type: Type.STRING, description: 'Name of the hiring company' },
    jobRole: { type: Type.STRING, description: 'Job title or role name' },
    requiredSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of technical or soft skills mentioned',
    },
    eligibilityCriteria: {
      type: Type.STRING,
      description: 'Summary of eligibility criteria (degree, branch, CGPA, backlogs, batch)',
    },
    cgpaRequirement: {
      type: Type.NUMBER,
      nullable: true,
      description: 'Minimum CGPA on a 10-point scale if specified, otherwise null',
    },
    graduationYear: {
      type: Type.INTEGER,
      nullable: true,
      description: 'Eligible graduation year (e.g. 2026) if specified, otherwise null',
    },
    deadlineISO: {
      type: Type.STRING,
      nullable: true,
      description: 'Application deadline in ISO-8601 format (YYYY-MM-DD or full ISO) if clearly stated, otherwise null',
    },
    deadlineText: {
      type: Type.STRING,
      description: 'Raw deadline text from the notification, or "Not specified"',
    },
    applicationLink: {
      type: Type.STRING,
      description: 'Application URL or email if stated, otherwise empty string',
    },
    location: {
      type: Type.STRING,
      description: 'Job location if stated, otherwise "Not specified"',
    },
    compensation: {
      type: Type.STRING,
      description: 'CTC / Stipend if stated, otherwise "Not specified"',
    },
    jobDescription: {
      type: Type.STRING,
      description: 'Concise 2-3 sentence summary of responsibilities and role',
    },
    contactEmail: {
      type: Type.STRING,
      description: 'HR or placement contact email if present, otherwise empty string',
    },
    missingInformation: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        'List of critical placement fields that are missing or ambiguous (e.g., "Minimum CGPA requirement", "Eligible graduation year", "Application link", "Exact deadline")',
    },
  },
  required: [
    'companyName',
    'jobRole',
    'requiredSkills',
    'eligibilityCriteria',
    'deadlineText',
    'jobDescription',
    'missingInformation',
  ],
};

export async function placementExtractorTool({ rawText }) {
  if (!rawText || typeof rawText !== 'string' || rawText.trim().length < 25) {
    throw new Error('Notification text is too short or invalid to extract placement details.');
  }

  const ai = getGeminiClient();
  const model = getGeminiModel();

  const prompt = `You are a precise placement notification parser for college students.
Extract structured placement details from the notification below.
Rules:
- Never invent or guess missing values.
- If minimum CGPA is not explicitly stated, set cgpaRequirement to null and include "Minimum CGPA requirement" in missingInformation.
- If graduation year / batch is not explicitly stated, set graduationYear to null and include "Eligible graduation year" in missingInformation.
- If the application link is not stated, set applicationLink to "" and include "Application link" in missingInformation.
- If the deadline is vague (e.g. "end of month", "soon", or missing), set deadlineISO to null and include "Exact application deadline" in missingInformation.
- Normalize CGPA to a 10-point scale if given as percentage (e.g., 70% -> 7.0) only if explicitly stated; otherwise null.

Notification Text:
"""
${rawText.trim()}
"""`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: extractionSchema,
      temperature: 0.1,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned an empty response during placement extraction.');
  }

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    throw new Error(`Failed to parse Gemini JSON output: ${err.message}`);
  }

  if (!parsed.companyName || !parsed.jobRole) {
    throw new Error('Extracted data is missing mandatory companyName or jobRole.');
  }

  return {
    companyName: parsed.companyName.trim(),
    jobRole: parsed.jobRole.trim(),
    requiredSkills: Array.isArray(parsed.requiredSkills) ? parsed.requiredSkills : [],
    eligibilityCriteria: parsed.eligibilityCriteria || 'Not specified',
    cgpaRequirement: typeof parsed.cgpaRequirement === 'number' ? parsed.cgpaRequirement : null,
    graduationYear: typeof parsed.graduationYear === 'number' ? parsed.graduationYear : null,
    deadlineISO: parsed.deadlineISO || null,
    deadlineText: parsed.deadlineText || 'Not specified',
    applicationLink: parsed.applicationLink || '',
    location: parsed.location || 'Not specified',
    compensation: parsed.compensation || 'Not specified',
    jobDescription: parsed.jobDescription || '',
    contactEmail: parsed.contactEmail || '',
    missingInformation: Array.isArray(parsed.missingInformation) ? parsed.missingInformation : [],
  };
}
