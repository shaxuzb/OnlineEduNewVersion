import { geminiApiKey } from "./tutorConfig";
import { TUTOR_PROMPT } from "./tutorPrompt";

export type TutorTurn = { role: "user" | "model"; text: string };

export type TutorErrorCode = "limit" | "busy" | "network" | "blocked" | "key";

export class TutorError extends Error {
  constructor(readonly code: TutorErrorCode) {
    super(code);
    this.name = "TutorError";
  }
}

/**
 * Light models: they answer in seconds and, given time to think, find the
 * student's mistake. The second one helps when the first is busy or used up.
 */
export const TUTOR_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const TIMEOUT_MS = 20_000;
/** Enough to follow the exercise, without resending a long conversation. */
const MAX_TURNS = 16;

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
};

/** The latest turns, starting with the student as the API requires. */
export const recentTurns = (turns: TutorTurn[]): TutorTurn[] => {
  const latest = turns.slice(-MAX_TURNS);
  const start = latest.findIndex((turn) => turn.role === "user");
  return start < 0 ? [] : latest.slice(start);
};

const errorCode = (status: number): TutorErrorCode => {
  if (status === 429) return "limit";
  if (status === 401 || status === 403) return "key";
  return "busy";
};

const requestAnswer = async (
  model: string,
  turns: TutorTurn[],
): Promise<string> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE_URL}/${model}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: TUTOR_PROMPT }] },
        contents: turns.map(({ role, text }) => ({ role, parts: [{ text }] })),
        generationConfig: { thinkingConfig: { thinkingLevel: "medium" } },
      }),
    });
    if (!response.ok) throw new TutorError(errorCode(response.status));

    const body = (await response.json()) as GeminiResponse;
    const answer = (body.candidates?.[0]?.content?.parts ?? [])
      .filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("")
      .trim();
    if (!answer) throw new TutorError("blocked");
    return answer;
  } catch (error) {
    if (error instanceof TutorError) throw error;
    // Too slow counts as busy, so the next model gets its turn.
    throw new TutorError(controller.signal.aborted ? "busy" : "network");
  } finally {
    clearTimeout(timer);
  }
};

/** Asks the tutor for the next message of the conversation. */
export const askTutor = async (turns: TutorTurn[]): Promise<string> => {
  const context = recentTurns(turns);
  let lastError = new TutorError("busy");
  for (const model of TUTOR_MODELS) {
    try {
      return await requestAnswer(model, context);
    } catch (error) {
      lastError = error as TutorError;
      // Another model helps only when this one is busy or out of quota.
      if (lastError.code !== "busy" && lastError.code !== "limit") break;
    }
  }
  throw lastError;
};
