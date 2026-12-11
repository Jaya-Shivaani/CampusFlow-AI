import { profileRetrievalTool } from '../tools/profileRetrievalTool.js';
import { eligibilityEvaluationTool } from '../tools/eligibilityEvaluationTool.js';

export async function runEligibilityChecker({ extracted }) {
  const profile = await profileRetrievalTool();
  const evaluation = await eligibilityEvaluationTool({ extracted, profile });

  return {
    profile,
    evaluation,
  };
}
