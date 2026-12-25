/** One answer under the board. */
export type LessonOption = {
  id: string;
  /** LaTeX; drawn as a formula. */
  math?: string;
  label?: string;
  isRight: boolean;
  /** What the tutor says once it is chosen. */
  reply: string;
  /** The board shows where this mistake leads, until it is taken back. */
  isTrap?: boolean;
};

/**
 * `pick`: one right option. `collect`: every option has to be chosen.
 * `explore`: something to try on the board, then one button to go on.
 */
export type LessonStep = {
  kind: "pick" | "collect" | "explore";
  prompt: string;
  options: LessonOption[];
  hint: string;
  /** `collect`: what to say after the first, second and third option. */
  replies?: string[];
  /** The finished move in the notes under the board: "24 : 8 = 3". */
  note?: string;
};

export type Operator = "+" | "−" | "·" | ":";

/** One operation of an expression: `at` counts the operators from the left. */
export type Move = {
  at: number;
  left: number;
  operator: Operator;
  right: number;
  result: number;
};

export type LessonBoard =
  | { kind: "formula"; question: string; task: string; lines: string[][] }
  | {
      kind: "expression";
      numbers: number[];
      operators: Operator[];
      moves: Move[];
      /** For each step: the move it belongs to and whether it is chosen. */
      places: { move: number; isChosen: boolean }[];
    }
  | { kind: "balance"; a: number; b: number; c: number }
  | { kind: "triangle"; first: number; second: number };

export type Lesson = {
  board: LessonBoard;
  steps: LessonStep[];
  /** Said when the answer is found. */
  win: string;
};

/** A lesson worked out in code, with the answer it arrives at. */
export type BuiltLesson = Lesson & { value: number };
