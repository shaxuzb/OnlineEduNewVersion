import { geminiApiKey } from "./tutorConfig";

export type TutorErrorCode = "limit" | "busy" | "network" | "blocked" | "key";

export class TutorError extends Error {
  constructor(readonly code: TutorErrorCode) {
    super(code);
    this.name = "TutorError";
  }
}

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

type GeminiResponse = {
  candidates?: {
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
};

const errorCode = (status: number): TutorErrorCode => {
  if (status === 429) return "limit";
  if (status === 401 || status === 403) return "key";
  return "busy";
};

/** One request to one model; the answer comes without the model's thoughts. */
export const requestGemini = async (
  model: string,
  body: object,
  timeoutMs: number,
): Promise<string> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${BASE_URL}/${model}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiApiKey,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new TutorError(errorCode(response.status));

    const answer = ((await response.json()) as GeminiResponse).candidates?.[0]
      ?.content?.parts;
    const text = (answer ?? [])
      .filter((part) => !part.thought)
      .map((part) => part.text ?? "")
      .join("")
      .trim();
    if (!text) throw new TutorError("blocked");
    return text;
  } catch (error) {
    if (error instanceof TutorError) throw error;
    // Too slow counts as busy, so the next attempt gets its turn.
    throw new TutorError(controller.signal.aborted ? "busy" : "network");
  } finally {
    clearTimeout(timer);
  }
};
