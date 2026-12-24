import { requestGemini, TutorError } from "./geminiRequest";
import { TUTOR_PROMPT } from "./tutorPrompt";

export { TutorError } from "./geminiRequest";
export type { TutorErrorCode } from "./geminiRequest";

export type TutorTurn = { role: "user" | "model"; text: string };

/**
 * Light models: they answer in seconds and, given time to think, find the
 * student's mistake. The second one helps when the first is busy or used up.
 */
export const TUTOR_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

const TIMEOUT_MS = 20_000;
/** Enough to follow the exercise, without resending a long conversation. */
const MAX_TURNS = 16;

/** The latest turns, starting with the student as the API requires. */
export const recentTurns = (turns: TutorTurn[]): TutorTurn[] => {
  const latest = turns.slice(-MAX_TURNS);
  const start = latest.findIndex((turn) => turn.role === "user");
  return start < 0 ? [] : latest.slice(start);
};

/** Asks the tutor for the next message of the conversation. */
export const askTutor = async (turns: TutorTurn[]): Promise<string> => {
  const body = {
    systemInstruction: { parts: [{ text: TUTOR_PROMPT }] },
    contents: recentTurns(turns).map(({ role, text }) => ({
      role,
      parts: [{ text }],
    })),
    generationConfig: { thinkingConfig: { thinkingLevel: "medium" } },
  };
  let lastError = new TutorError("busy");
  for (const model of TUTOR_MODELS) {
    try {
      return await requestGemini(model, body, TIMEOUT_MS);
    } catch (error) {
      lastError = error as TutorError;
      // Another model helps only when this one is busy or out of quota.
      if (lastError.code !== "busy" && lastError.code !== "limit") break;
    }
  }
  throw lastError;
};
