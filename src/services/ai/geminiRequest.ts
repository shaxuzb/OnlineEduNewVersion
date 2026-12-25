import { geminiApiKey } from "./tutorConfig";

export type TutorErrorCode = "limit" | "busy" | "network" | "blocked" | "key";

export class TutorError extends Error {
  constructor(readonly code: TutorErrorCode) {
    super(code);
    this.name = "TutorError";
  }
}

export const API_URL = "https://generativelanguage.googleapis.com";

type Part = {
  text?: string;
  thought?: boolean;
  inlineData?: { data?: string };
};
type GeminiResponse = { candidates?: { content?: { parts?: Part[] } }[] };

export const errorCode = (status: number): TutorErrorCode => {
  if (status === 429) return "limit";
  if (status === 401 || status === 403) return "key";
  return "busy";
};

const request = async (
  model: string,
  body: object,
  timeoutMs: number,
): Promise<Part[]> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(
      `${API_URL}/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": geminiApiKey,
        },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) throw new TutorError(errorCode(response.status));
    const { candidates } = (await response.json()) as GeminiResponse;
    return candidates?.[0]?.content?.parts ?? [];
  } catch (error) {
    if (error instanceof TutorError) throw error;
    // Too slow counts as busy, so the next attempt gets its turn.
    throw new TutorError(controller.signal.aborted ? "busy" : "network");
  } finally {
    clearTimeout(timer);
  }
};

/** One request to one model; the answer comes without the model's thoughts. */
export const requestGemini = async (
  model: string,
  body: object,
  timeoutMs: number,
): Promise<string> => {
  const text = (await request(model, body, timeoutMs))
    .filter((part) => !part.thought)
    .map((part) => part.text ?? "")
    .join("")
    .trim();
  if (!text) throw new TutorError("blocked");
  return text;
};

/** Speech as base64: 24 kHz, 16-bit, one channel. */
export const requestSpeech = async (
  model: string,
  body: object,
  timeoutMs: number,
): Promise<string> => {
  const parts = await request(model, body, timeoutMs);
  const sound = parts.find((part) => part.inlineData?.data)?.inlineData?.data;
  if (!sound) throw new TutorError("blocked");
  return sound;
};
