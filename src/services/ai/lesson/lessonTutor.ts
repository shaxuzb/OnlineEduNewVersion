import {
  requestGemini,
  TutorError,
  type TutorErrorCode,
} from "../geminiRequest";
import { isSameAnswer, toNumber } from "../sameAnswer";
import type { TutorBook } from "../tutorBook";
import { equationLesson } from "./equation";
import { expressionLesson } from "./expression";
import { triangleLesson } from "./triangle";
import {
  cleanFormula,
  cleanText,
  equalityParts,
  splitChain,
} from "./tutorText";
import type { BuiltLesson, Lesson, LessonOption, LessonStep } from "./types";

/** `unsure`: the tutor's answer never matched the answer key. */
export type LessonErrorCode = TutorErrorCode | "notFound" | "unsure";

export class LessonError extends Error {
  constructor(readonly code: LessonErrorCode) {
    super(code);
    this.name = "LessonError";
  }
}

export type LessonQuestion = {
  /** Where it is in the book: "3-savol", "36-savolning a) qismi". */
  place: string;
  correctAnswer: string;
};

const LIGHT = "gemini-3.5-flash-lite";
const STRONG = "gemini-4-hydrogen";
/**
 * The light model answers in seconds and a second try usually corrects it. The
 * strong one is slower and often busy, but has its own quota. The last two are
 * for the minutes when the service turns requests away.
 */
const ATTEMPTS = [LIGHT, LIGHT, STRONG, LIGHT, STRONG];
/** After so many wrong solutions another one is not worth the wait. */
const MAX_SOLUTIONS = 3;
/** An answer takes 3 to 10 seconds; a longer silence is a stuck request. */
const TIMEOUT_MS = 25_000;
/** No new attempt after this: the student is waiting. */
const PATIENCE_MS = 35_000;
const BUSY_PAUSE_MS = 1_500;

const text = { type: "STRING" };
const integer = { type: "INTEGER" };
const object = (properties: Record<string, object>) => ({
  type: "OBJECT",
  properties,
  required: Object.keys(properties),
  propertyOrdering: Object.keys(properties),
});
const list = (items: object) => ({ type: "ARRAY", items });

/** The answer comes last: written first, it would be a guess. */
const SCHEMA = object({
  found: { type: "BOOLEAN" },
  question: text,
  task: text,
  steps: list(
    object({
      prompt: text,
      hint: text,
      options: list(
        object({
          text,
          isFormula: { type: "BOOLEAN" },
          isRight: { type: "BOOLEAN" },
          reply: text,
        }),
      ),
      lines: list(text),
    }),
  ),
  win: text,
  value: text,
  model: object({
    kind: {
      type: "STRING",
      enum: ["none", "expression", "equation", "triangle"],
    },
    expression: text,
    numbers: list(integer),
  }),
  letter: { type: "STRING", enum: ["A", "B", "C", "D", "E", "F", "none"] },
  answer: text,
});

/** The key is not mentioned on purpose: the tutor would bend to it. */
export const lessonPrompt = (place: string) =>
  `Ilovadagi test kitobidan ${place}ni topib, undan jonli dars tuz: o‘quvchi yechimni o‘zi, tugma tanlab topadi. O‘zbek tilida (lotin yozuvida), “siz” deb yoz.
Avval misolni o‘zing to‘liq yech va natijani boshqa yo‘l bilan tekshir. Chizma bo‘lsa, undagi belgilarga diqqat bilan qara.
- found: savol kitobda bormi. Topilmasa false, qolganini bo‘sh qoldir.
- question: savolning sharti to‘liq va qisqa, javob variantlarisiz.
- task: ishlanadigan ifoda yoki tenglama LaTeX bilan. Shartda qanday berilgan bo‘lsa, shunday; o‘zing tanlagan formula emas. Faqat matnli masala bo‘lsa, bo‘sh.
- steps: 2–5 ta kichik qadam, har birida bitta qaror yoki bitta hisob:
  - prompt: ko‘pi bilan 5 so‘zli savol, masalan “50 ni qanday ajratamiz?”.
  - options: 3 ta javob, faqat bittasi to‘g‘ri (isRight). Xatolari o‘quvchilar chindan qiladigan xato bo‘lsin, to‘g‘ri javobga teng bo‘lmasin. text juda qisqa: formula bo‘lsa LaTeX va isFormula true, aks holda ko‘pi bilan 5 so‘z va isFormula false.
  - reply: shu javob tanlanganda ustoz aytadigan bir-ikki qisqa gap, ko‘pi bilan 15 so‘z. To‘g‘ri javobda: nega to‘g‘ri. Xato javobda: aynan nimada adashgani, lekin to‘g‘ri javobni aytma. Gapni “Xato” yoki “Noto‘g‘ri” deb boshlama, sabrli ustozdek iliq gapir.
  - hint: “Maslahat” bosilganda aytiladigan yo‘naltiruvchi gap, ko‘pi bilan 15 so‘z, javobni aytmaydi.
  - lines: qadam bajarilgach doskaga yoziladigan 1–2 ta tenglik, so‘zsiz LaTeX. Har bir son qayerdan chiqqani ko‘rinsin.
- Oxirgi qadam savolning javobi bilan tugasin.
- win: bir-ikki qisqa gap: avval javobning o‘zi, keyin o‘rganilgan qoida. Masalan: “Topdingiz, 3√2! Bir xil ildizlar oddiy narsalarday qo‘shiladi.”
- value: javobning qiymati LaTeX bilan, izohsiz.
- model: misolning o‘zi aynan shu turlardan biri bo‘lsagina: “expression” — natural sonli, qavssiz va kasrsiz amallar tartibi, expression ga yoz (32 - 24 : 8 * 3); “equation” — ax + b = c tenglama, numbers ga [a, b, c]; “triangle” — uchburchakning ikki burchagi berilgan, uchinchisi so‘ralgan, numbers ga ikki burchak. Boshqa har qanday holatda “none”.
- letter: savolning A, B, C, D… javob variantlari bo‘lsa, natijang turgan variantning harfi. Variantlar bo‘lmasa yoki natijang ularda yo‘q bo‘lsa, “none”.
- answer: javobning o‘zi LaTeX bilan.
Gaplar jonli va sodda bo‘lsin, ovoz chiqarib o‘qiladi. question, prompt, reply, hint va win ichida LaTeX ishlatma: √, π, ², ·, : belgilarini yoz.`;

/** Why the tutor starts again: a wrong solution, or nobody answered. */
export type RetryReason = "wrong" | "busy";

type Raw = Record<string, unknown>;
const rawList = (value: unknown): Raw[] =>
  Array.isArray(value) ? (value as Raw[]) : [];

/** Mixes the options: the tutor likes to write the right one first. */
const mix = (options: LessonOption[], seed: number) => {
  const shift = (seed * 2 + 1) % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
};

const isSameValue = (a: string, b: string): boolean => {
  if (a.replace(/\s/g, "") === b.replace(/\s/g, "")) return true;
  const [left, right] = [equalityParts(a), equalityParts(b)];
  // "6x - 1 = 5" and "6x + 1 = 5" differ, though both end with 5.
  if (left.length > 1 && right.length > 1) {
    return (
      left.length === right.length &&
      left.every((part, at) => isSameValue(part, right[at]))
    );
  }
  const [first, second] = [toNumber(a), toNumber(b)];
  return first !== null && second !== null && Math.abs(first - second) < 1e-9;
};

/** 7.3 as a rounded 7.28 is not a mistake; 8 instead of 9 is. */
const isFalse = (line: string) => {
  if (/\\approx|≈/.test(line)) return false;
  // "π = 180°" names one angle in two ways.
  if (line.includes("\\pi") && line.includes("\\circ")) return false;
  const values = equalityParts(line).map(toNumber);
  return values.some((value, at) => {
    const before = values[at - 1];
    return (
      at > 0 &&
      value !== null &&
      before !== null &&
      Math.abs(value - before) >
        0.01 * Math.max(1, Math.abs(value), Math.abs(before))
    );
  });
};

const parseStep = (raw: Raw, index: number): LessonStep | null => {
  const all = rawList(raw.options)
    .map((option, at): LessonOption => {
      const isFormula = option.isFormula === true;
      return {
        id: String(at),
        math: isFormula ? cleanFormula(option.text) : undefined,
        label: isFormula ? undefined : cleanText(option.text),
        isRight: option.isRight === true,
        reply: cleanText(option.reply),
      };
    })
    .filter((option) => (option.math || option.label) && option.reply);
  const right = all.filter((option) => option.isRight);
  if (right.length !== 1) return null;
  const name = (option: LessonOption) => option.math ?? option.label ?? "";
  const options = all.filter(
    (option, at) =>
      option.isRight ||
      (!isSameValue(name(option), name(right[0])) &&
        all.findIndex((other) => name(other) === name(option)) === at),
  );
  const prompt = cleanText(raw.prompt);
  if (options.length < 2 || !prompt) return null;
  return {
    kind: "pick",
    prompt,
    hint: cleanText(raw.hint),
    options: mix(options.slice(0, 4), index),
  };
};

/** "Hisoblang: 24 : 8" over a large "24 : 8" would say it twice. */
const withoutTask = (question: string, task: string) =>
  (task && question.endsWith(task)
    ? question.slice(0, -task.length).trim()
    : question) || question;

type Parsed = {
  found: boolean;
  /** The letter of the option and the answer itself. */
  answers: string[];
  lesson: Lesson | null;
};

/** The lesson worked out in code, when it arrives at the same answer. */
const builtLesson = (raw: Raw, value: string): BuiltLesson | null => {
  const model = (raw.model ?? {}) as Raw;
  const [a, b, c] = Array.isArray(model.numbers)
    ? model.numbers.map(Number)
    : [];
  const lesson =
    model.kind === "expression"
      ? expressionLesson(String(model.expression ?? ""))
      : model.kind === "equation"
        ? equationLesson(a, b, c)
        : model.kind === "triangle"
          ? triangleLesson(a, b)
          : null;
  return lesson && isSameValue(value, String(lesson.value)) ? lesson : null;
};

export const parseLesson = (json: string): Parsed | null => {
  let raw: Raw;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  const answers = [String(raw.letter ?? ""), String(raw.answer ?? "")];
  if (raw.found !== true) return { found: false, answers, lesson: null };

  const built = builtLesson(raw, cleanFormula(raw.value));
  if (built) return { found: true, answers, lesson: built };

  const rawSteps = rawList(raw.steps);
  const steps = rawSteps.map(parseStep);
  const lines = rawSteps.map((step) =>
    (Array.isArray(step.lines) ? step.lines : [])
      .map(cleanFormula)
      .filter(Boolean),
  );
  const written = new Set<string>();
  const isNew = (line: string) =>
    !written.has(line) && Boolean(written.add(line));
  const isSound =
    steps.length > 0 && steps.every(Boolean) && !lines.flat().some(isFalse);
  return {
    found: true,
    answers,
    lesson: isSound
      ? {
          board: {
            kind: "formula",
            question: withoutTask(cleanText(raw.question), cleanText(raw.task)),
            task: cleanFormula(raw.task),
            lines: lines.map((step) => step.filter(isNew).flatMap(splitChain)),
          },
          steps: steps as LessonStep[],
          win: cleanText(raw.win),
        }
      : null,
  };
};

/**
 * Makes a lesson of one question of the book. The tutor solves it without
 * seeing the answer key, and only a lesson that arrives at the key's answer is
 * shown.
 */
export const createLesson = async (
  book: TutorBook,
  { place, correctAnswer }: LessonQuestion,
  onRetry?: (reason: RetryReason) => void,
): Promise<Lesson> => {
  const body = {
    contents: [
      {
        role: "user",
        parts: [
          { fileData: { mimeType: "application/pdf", fileUri: book.uri } },
          { text: lessonPrompt(place) },
        ],
      },
    ],
    generationConfig: {
      thinkingConfig: { thinkingLevel: "medium" },
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
    },
  };

  const failures: LessonErrorCode[] = [];
  const isSolved = (code?: LessonErrorCode) =>
    code === "unsure" || code === "notFound";
  const startedAt = Date.now();
  for (const model of ATTEMPTS) {
    if (failures.length) {
      if (
        failures.filter(isSolved).length >= MAX_SOLUTIONS ||
        Date.now() - startedAt > PATIENCE_MS
      ) {
        break;
      }
      onRetry?.(isSolved(failures[failures.length - 1]) ? "wrong" : "busy");
    }
    try {
      const result = parseLesson(await requestGemini(model, body, TIMEOUT_MS));
      if (!result) {
        failures.push("busy");
      } else if (!result.found) {
        failures.push("notFound");
      } else if (
        result.lesson &&
        result.answers.some((answer) => isSameAnswer(answer, correctAnswer))
      ) {
        return result.lesson;
      } else {
        failures.push("unsure");
      }
    } catch (error) {
      const code = error instanceof TutorError ? error.code : "network";
      // Asking again helps neither without the internet nor without a key.
      if (code === "network" || code === "key") throw new LessonError(code);
      failures.push(code);
      if (code === "busy" || code === "limit") {
        await new Promise((resolve) => setTimeout(resolve, BUSY_PAUSE_MS));
      }
    }
  }
  // What was learned about the question says more than a busy server.
  throw new LessonError(
    failures.find((code) => code === "unsure") ??
      failures.find((code) => code === "notFound") ??
      failures[failures.length - 1],
  );
};
