import { Type } from '@google/genai';
import { getGeminiClient, getGeminiModel } from '../config/gemini.js';

const eligibilitySchema = {
  type: Type.OBJECT,
  properties: {
    status: {
      type: Type.STRING,
      enum: ['Eligible', 'Not Eligible', 'Needs Manual Review'],
    },
    reasoning: { type: Type.STRING },
    confidenceScore: { type: Type.NUMBER },
  },
  required: ['status', 'reasoning', 'confidenceScore'],
};

export async function eligibilityEvaluationTool({ extracted, profile }) {
  const studentSkillsLower = (profile.skills || []).map((s) => s.toLowerCase());
  const requiredSkills = extracted.requiredSkills || [];

  const matchedSkills = requiredSkills.filter((req) =>
    studentSkillsLower.some(
      (stu) => req.toLowerCase().includes(stu) || stu.includes(req.toLowerCase())
    )
  );
  const missingSkills = requiredSkills.filter((req) => !matchedSkills.includes(req));

  // Hard deterministic checks first (safety & accuracy)
  const hardFailures = [];
  if (
    typeof extracted.cgpaRequirement === 'number' &&
    profile.cgpa < extracted.cgpaRequirement
  ) {
    hardFailures.push(
      `Minimum CGPA required is ${extracted.cgpaRequirement}, but student's current CGPA is ${profile.cgpa}.`
    );
  }

  if (
    typeof extracted.graduationYear === 'number' &&
    profile.graduationYear !== extracted.graduationYear
  ) {
    hardFailures.push(
      `Eligible graduation batch is ${extracted.graduationYear}, but student's graduation year is ${profile.graduationYear}.`
    );
  }

  // Check for incomplete critical eligibility info
  const criticalMissing = (extracted.missingInformation || []).filter((item) =>
    /cgpa|graduation|batch|eligibility|link|deadline/i.test(item)
  );

  if (hardFailures.length > 0) {
    return {
      eligibilityStatus: 'Not Eligible',
      eligibilityReasoning: hardFailures.join(' '),
      matchedSkills,
      missingSkills,
      confidenceScore: 0.98,
    };
  }

  if (
    extracted.cgpaRequirement === null ||
    extracted.graduationYear === null ||
    criticalMissing.length >= 2
  ) {
    const missingList =
      extracted.missingInformation?.length > 0
        ? extracted.missingInformation.join(', ')
        : 'CGPA requirement or graduation batch';
    return {
      eligibilityStatus: 'Needs Manual Review',
      eligibilityReasoning: `Notification has incomplete or ambiguous eligibility details (${missingList}). Manual verification with the Training & Placement Office is required before proceeding.`,
      matchedSkills,
      missingSkills,
      confidenceScore: 0.85,
    };
  }

  // Use Gemini for nuanced degree/branch/criteria evaluation & clear explanation
  const ai = getGeminiClient();
  const model = getGeminiModel();

  const prompt = `Evaluate whether this student is eligible for the placement opportunity.
Student Profile:
- Degree/Branch: ${profile.degree} in ${profile.branch}
- Graduation Year: ${profile.graduationYear}
- CGPA: ${profile.cgpa}
- Active Backlogs: ${profile.activeBacklogs}
- Skills: ${(profile.skills || []).join(', ')}

Opportunity Criteria:
- Company: ${extracted.companyName}
- Role: ${extracted.jobRole}
- Eligibility Criteria: ${extracted.eligibilityCriteria}
- Minimum CGPA: ${extracted.cgpaRequirement}
- Target Batch: ${extracted.graduationYear}
- Required Skills: ${requiredSkills.join(', ')}
- Matched Skills: ${matchedSkills.join(', ')}

Return JSON with status ("Eligible", "Not Eligible", or "Needs Manual Review"), a clear 2-3 sentence reasoning referencing the student's actual CGPA, batch, degree, and skill match, and confidenceScore (0 to 1).`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: eligibilitySchema,
      temperature: 0.1,
    },
  });

  const parsed = JSON.parse(response.text);

  return {
    eligibilityStatus: parsed.status,
    eligibilityReasoning: parsed.reasoning,
    matchedSkills,
    missingSkills,
    confidenceScore: typeof parsed.confidenceScore === 'number' ? parsed.confidenceScore : 0.9,
  };
}
