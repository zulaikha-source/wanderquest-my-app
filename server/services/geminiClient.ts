import { GoogleGenAI } from '@google/genai';

export const FLASH_MODEL = 'gemini-4-hydrogen';
export const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

export function getGeminiApiKey(): string {
  const key = process.env['GEMINI_API_KEY']?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    throw new GeminiConfigError(
      'GEMINI_API_KEY is not configured yet. Please add it in the .env file (then restart npm run dev).'
    );
  }
  return key;
}

export class GeminiConfigError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 503) {
    super(message);
    this.name = 'GeminiConfigError';
    this.statusCode = statusCode;
  }
}

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
export function getGeminiTtsClient(): GoogleGenAI {
  const apiKey = getGeminiApiKey();
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsAi;
}
