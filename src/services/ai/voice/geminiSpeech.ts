import { requestSpeech, TutorError } from "../geminiRequest";
import { cutSpeech, SpokenLine } from "./speechCuts";
import { spokenText } from "./uzbekSpeech";

/** Both read Uzbek with the same voice, and each has its own quota. */
const VOICE_MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];
const VOICE = "Leda";
const TIMEOUT_MS = 90_000;
/** The limits are counted by the minute: a later try often gets through. */
const PAUSES_MS = [0, 15_000, 30_000];
/** The model leaves out the words in brackets and is silent instead. */
const PAUSE = "\n\n[long pause]\n\n";

/** Reads the lines aloud, in one request for all of them. */
export const speakLines = async (lines: string[]): Promise<SpokenLine[]> => {
  const spoken = lines.map(spokenText);
  const body = {
    contents: [{ parts: [{ text: spoken.join(PAUSE) }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } },
      },
    },
  };
  let lastError = new TutorError("busy");
  for (const pause of PAUSES_MS) {
    if (pause) await new Promise((resolve) => setTimeout(resolve, pause));
    for (const model of VOICE_MODELS) {
      try {
        const cut = cutSpeech(
          await requestSpeech(model, body, TIMEOUT_MS),
          spoken.map((line) => line.length),
        );
        if (cut) return cut;
      } catch (error) {
        lastError = error as TutorError;
        if (lastError.code === "network" || lastError.code === "key") {
          throw lastError;
        }
      }
    }
  }
  throw lastError;
};
