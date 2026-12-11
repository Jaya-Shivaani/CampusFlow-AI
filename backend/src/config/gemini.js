import { GoogleGenAI } from '@google/genai';

let genAIClient = null;

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please set a valid GEMINI_API_KEY in backend/.env.'
    );
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  if (!genAIClient) {
    genAIClient = new GoogleGenAI({ apiKey });
  }
  return genAIClient;
}

export function getGeminiModel() {
  return process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
}

export async function generateContentWithRetry(params, maxAttempts = 3) {
  const ai = getGeminiClient();
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastError = err;
      const msg = String(err?.message || '');
      const isTransient =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED');

      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }

      const delayMs = 1000 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}
