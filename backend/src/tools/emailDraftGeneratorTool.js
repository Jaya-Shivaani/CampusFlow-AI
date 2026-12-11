import { Type } from '@google/genai';
import { getGeminiClient, getGeminiModel } from '../config/gemini.js';

const emailSchema = {
  type: Type.OBJECT,
  properties: {
    subject: { type: Type.STRING },
    body: { type: Type.STRING },
  },
  required: ['subject', 'body'],
};

export async function emailDraftGeneratorTool({ opportunity, profile }) {
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const prompt = `Draft a concise, professional placement application email for a college student.
Student:
- Name: ${profile.name}
- Degree: ${profile.degree} in ${profile.branch} (Batch of ${profile.graduationYear})
- CGPA: ${profile.cgpa}
- Skills: ${(profile.skills || []).join(', ')}
- Summary: ${profile.resumeSummary}

Target Opportunity:
- Company: ${opportunity.companyName}
- Role: ${opportunity.jobRole}
- Matched Skills: ${(opportunity.matchedSkills || []).join(', ')}
- Job Description: ${opportunity.jobDescription}

Return JSON with "subject" and "body". Keep the body under 180 words, polite, specific to the matched skills, and ready for the student to review before sending.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: emailSchema,
      temperature: 0.4,
    },
  });

  const parsed = JSON.parse(response.text);
  return {
    subject: parsed.subject,
    body: parsed.body,
    recipientHint: opportunity.contactEmail || `careers@${opportunity.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
    approvalStatus: 'pending_approval',
  };
}
