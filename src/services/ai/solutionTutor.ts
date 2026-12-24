import { requestGemini, TutorError, TutorErrorCode } from "./geminiRequest";
import { isSameAnswer } from "./sameAnswer";

export type SolutionStep = {
  title: string;
  text: string;
  /** LaTeX, one equality each. */
  formulas: string[];
  /** Said when the student did not understand the step. */
  easier: string;
};

export type SolutionExplanation = { question: string; steps: SolutionStep[] };

/** `unsure`: the tutor's answer never matched the answer key. */
export type SolutionErrorCode = TutorErrorCode | "notFound" | "unsure";

export class SolutionError extends Error {
  constructor(readonly code: SolutionErrorCode) {
    super(code);
    this.name = "SolutionError";
  }
}

export type SolutionQuestion = {
  /** Where it is in the book: "3-savol", "36-savolning a) qismi". */
  place: string;
  correctAnswer: string;
};

/**
 * The light model solved 12 of 13 exam questions in 4 to 9 seconds, and a
 * second try usually corrects it. The last one is slower and often busy, but
 * has its own quota. gemini-3.1-flash-lite is left out on purpose: even with
 * the right answer its explanations made no sense.
 */
const ATTEMPTS = [
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-4-hydrogen",
];
const TIMEOUT_MS = 30_000;
const BUSY_PAUSE_MS = 1_000;

const text = { type: "STRING" };
const STEP_FIELDS = ["title", "text", "formulas", "easier"];
/** The answer comes last: written first, it would be a guess. */
const FIELDS = ["found", "question", "steps", "answer"];
const SCHEMA = {
  type: "OBJECT",
  properties: {
    found: { type: "BOOLEAN" },
    question: text,
    steps: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          title: text,
          text,
          formulas: { type: "ARRAY", items: text },
          easier: text,
        },
        required: STEP_FIELDS,
        propertyOrdering: STEP_FIELDS,
      },
    },
    answer: text,
  },
  required: FIELDS,
  propertyOrdering: FIELDS,
};

/** The key is not mentioned on purpose: the tutor would bend to it. */
export const solutionPrompt = (place: string) =>
  `Ilovadagi test kitobidan ${place}ni topib, o‘quvchiga yechimini o‘zbek tilida (lotin yozuvida, “siz” deb) tushuntir.
Avval misolni o‘zing to‘liq yech va natijani boshqa yo‘l bilan tekshir. Chizma bo‘lsa, undagi belgilarga diqqat bilan qara.
- found: savol kitobda bormi. Topilmasa false, qolganini bo‘sh qoldir.
- question: savolning qisqa mazmuni, bitta gap, formulasiz.
- steps: 2–4 qadam. Har birida: title — 2–4 so‘z; text — nima qilinadi va nega, bir-ikki sodda gap; formulas — shu qadam hisobi, 1–4 ta qisqa tenglik, har biri alohida, to‘liq LaTeX (\\frac, \\sqrt, \\cdot), $ belgisisiz va so‘zsiz; easier — o‘quvchi “tushunmadim” desa aytiladigan izoh: text ni takrorlamaydi, qoida nega shundayligini kichik butun sonli yoki hayotiy misolda ko‘rsatadi, masalan: “10 so‘mdan 3 so‘m, keyin yana 2 so‘m sarflasangiz, bu birdaniga 5 so‘m sarflagan bilan bir xil”.
- answer: variantli savolda faqat harf, boshqa savolda javobning o‘zi LaTeX bilan, izohsiz.
title, text, question va easier ichida LaTeX ishlatma: √, π, ², ·, : belgilarini yoz.
Hisobni tashlab ketma: har bir son qayerdan chiqqani formulas da ko‘rinsin, oxirgi qadam javob bilan tugasin. “Topamiz”, “hisoblaymiz” deb qo‘yishning o‘zi yetmaydi, qanday topilganini ko‘rsat. Bitta usulni tanla va oxirigacha shu usulda yech.`;

/** Plain Uzbek text: right apostrophes, no LaTeX left by accident. */
export const cleanText = (value: unknown): string =>
  typeof value !== "string"
    ? ""
    : value
        .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
        .replace(/\\sqrt\{([^{}]*)\}/g, "√$1")
        .replace(/\\pi\b/g, "π")
        .replace(/\\(?:cdot|times)\b/g, "·")
        .replace(/\^\{?2\}?(?!\d)/g, "²")
        .replace(/\^\{?3\}?(?!\d)/g, "³")
        .replace(/([oOgG])['’`ʻ]/g, "$1‘")
        .replace(/[$`]|\*\*/g, "")
        .replace(/'/g, "’")
        .trim();

/** "a = b = c" on two lines: a long chain would shrink to fit the screen. */
export const splitChain = (formula: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let at = 0; at < formula.length; at++) {
    if ("{([".includes(formula[at])) depth++;
    else if ("})]".includes(formula[at])) depth--;
    else if (
      formula[at] === "=" &&
      depth === 0 &&
      !/[!<>:]/.test(formula[at - 1] ?? "")
    ) {
      parts.push(formula.slice(start, at).trim());
      start = at;
    }
  }
  parts.push(formula.slice(start).trim());
  if (parts.length < 3 || /\\(?:begin|left)\b/.test(formula)) return [formula];
  return [`${parts[0]} ${parts[1]}`, ...parts.slice(2)];
};

type Parsed = SolutionExplanation & { found: boolean; answer: string };

const parse = (json: string): Parsed | null => {
  try {
    const raw = JSON.parse(json);
    const steps: SolutionStep[] = (raw.steps ?? [])
      .map((step: Record<string, unknown>) => ({
        title: cleanText(step.title),
        text: cleanText(step.text),
        formulas: (Array.isArray(step.formulas) ? step.formulas : [])
          .map((formula) => String(formula).replace(/\$/g, "").trim())
          .filter(Boolean)
          .flatMap(splitChain),
        easier: cleanText(step.easier),
      }))
      .filter((step: SolutionStep) => step.title || step.text);
    return {
      found: raw.found === true,
      question: cleanText(raw.question),
      steps,
      answer: String(raw.answer ?? ""),
    };
  } catch {
    return null;
  }
};

/**
 * Explains one question of the book. The tutor solves it without seeing the
 * answer key, and only a solution that arrives at the key's answer is shown.
 */
export const explainSolution = async (
  book: string,
  { place, correctAnswer }: SolutionQuestion,
  onRetry?: () => void,
): Promise<SolutionExplanation> => {
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          { inlineData: { mimeType: "application/pdf", data: book } },
          { text: solutionPrompt(place) },
        ],
      },
    ],
    generationConfig: {
      thinkingConfig: { thinkingLevel: "medium" },
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
    },
  };

  const failures: SolutionErrorCode[] = [];
  for (const [index, model] of ATTEMPTS.entries()) {
    if (index > 0) onRetry?.();
    try {
      const result = parse(await requestGemini(model, body, TIMEOUT_MS));
      if (!result) {
        failures.push("busy");
      } else if (!result.found || !result.steps.length) {
        failures.push("notFound");
      } else if (isSameAnswer(result.answer, correctAnswer)) {
        return { question: result.question, steps: result.steps };
      } else {
        failures.push("unsure");
      }
    } catch (error) {
      const code = error instanceof TutorError ? error.code : "network";
      // Asking again helps neither without the internet nor without a key.
      if (code === "network" || code === "key") throw new SolutionError(code);
      failures.push(code);
      if (code === "busy") {
        await new Promise((resolve) => setTimeout(resolve, BUSY_PAUSE_MS));
      }
    }
  }
  // What was learned about the question says more than a busy server.
  throw new SolutionError(
    failures.find((code) => code === "unsure") ??
      failures.find((code) => code === "notFound") ??
      failures[failures.length - 1],
  );
};
