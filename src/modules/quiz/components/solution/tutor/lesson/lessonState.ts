import type { Lesson } from "@/src/services/ai/lesson/types";

export type Mood = "calm" | "yes" | "oops";

export type LessonState = {
  /** Equals the number of steps once the lesson is finished. */
  step: number;
  /** Options already chosen in a `collect` step. */
  collected: string[];
  /** The mistake shown on the board, until it is taken back. */
  trap: string | null;
  /** The option that was just wrong. */
  wrong: string | null;
  isHinted: boolean;
  /** Steps that needed a hint or a second try. */
  missed: number[];
  /** A finished move being looked at again, by its place in the notes. */
  review: number | null;
  say: string;
  mood: Mood;
  /** Grows with every line, so that the same words can be said again. */
  turn: number;
};

export type LessonAction =
  | { type: "pick"; id: string }
  | { type: "takeBack" }
  | { type: "hint" }
  | { type: "review"; note: number | null }
  | { type: "restart" };

const TAKE_BACK =
  "Hechqisi yo‘q, qaytardik. Endi boshqa yurishni sinab ko‘ring.";
const GO_ON = "Darsga qaytdik. Davom etamiz.";
const reviewLine = (note: string, index: number) =>
  `${index + 1}-yurish: ${note}.`;

export const firstState = (intro: string): LessonState => ({
  step: 0,
  collected: [],
  trap: null,
  wrong: null,
  isHinted: false,
  missed: [],
  review: null,
  say: intro,
  mood: "calm",
  turn: 0,
});

/** Finished moves, in the order they were made. */
export const lessonNotes = ({ steps }: Lesson) =>
  steps.flatMap(({ note }, step) => (note ? [{ note, step }] : []));

const withMissed = ({ missed, step }: LessonState) =>
  missed.includes(step) ? missed : [...missed, step];

export const createReducer =
  (lesson: Lesson, intro: string) =>
  (state: LessonState, action: LessonAction): LessonState => {
    const turn = state.turn + 1;
    if (action.type === "restart") return { ...firstState(intro), turn };
    if (action.type === "review") {
      const seen = lessonNotes(lesson)[action.note ?? -1];
      return {
        ...state,
        turn,
        mood: "calm",
        review: seen ? action.note : null,
        say: seen ? reviewLine(seen.note, action.note!) : GO_ON,
      };
    }

    const step = lesson.steps[state.step];
    if (!step || state.review !== null) return state;
    if (action.type === "takeBack") {
      return state.trap
        ? {
            ...state,
            turn,
            trap: null,
            wrong: null,
            mood: "calm",
            say: TAKE_BACK,
          }
        : state;
    }
    if (action.type === "hint") {
      return {
        ...state,
        turn,
        wrong: null,
        isHinted: true,
        mood: "calm",
        say: step.hint,
        missed: step.kind === "pick" ? withMissed(state) : state.missed,
      };
    }

    const option = step.options.find(({ id }) => id === action.id);
    if (!option || state.trap || state.collected.includes(option.id)) {
      return state;
    }
    if (!option.isRight) {
      return {
        ...state,
        turn,
        wrong: option.id,
        trap: option.isTrap ? option.id : null,
        isHinted: false,
        mood: "oops",
        say: option.reply,
        missed: withMissed(state),
      };
    }

    const collected = [...state.collected, option.id];
    const isDone =
      step.kind !== "collect" || collected.length === step.options.length;
    const next = isDone ? state.step + 1 : state.step;
    return {
      ...state,
      turn,
      step: next,
      collected: isDone ? [] : collected,
      wrong: null,
      isHinted: false,
      mood: "yes",
      say:
        next === lesson.steps.length
          ? lesson.win
          : (step.replies?.[collected.length - 1] ?? option.reply),
    };
  };

/** Questions answered at the first try, out of all of them. */
export const lessonScore = (lesson: Lesson, missed: number[]) => {
  const total = lesson.steps.filter(({ kind }) => kind === "pick").length;
  return { total, right: total - missed.length };
};

/**
 * Everything the tutor may say, in two parts: the opening is asked for on its
 * own, because a short text is read out much sooner.
 */
export const lessonLines = (lesson: Lesson, intro: string): string[][] => {
  const linesOf = (index: number) => {
    const { options, hint, replies } = lesson.steps[index];
    const isLast = index === lesson.steps.length - 1;
    return [
      ...options
        .filter(({ isRight }) => !(isLast && isRight))
        .map(({ reply }) => reply),
      hint,
      ...(replies ?? []),
    ];
  };
  const hasTrap = lesson.steps.some(({ options }) =>
    options.some(({ isTrap }) => isTrap),
  );
  const notes = lessonNotes(lesson);
  const opening = new Set([intro, ...linesOf(0)].filter(Boolean));
  const rest = [
    ...lesson.steps.slice(1).flatMap((_, index) => linesOf(index + 1)),
    lesson.win,
    ...notes.map(({ note }, index) => reviewLine(note, index)),
    ...(notes.length ? [GO_ON] : []),
    ...(hasTrap ? [TAKE_BACK] : []),
  ];
  return [
    [...opening],
    [...new Set(rest)].filter((line) => line && !opening.has(line)),
  ];
};
