import type { LessonBoard } from "@/src/services/ai/lesson/types";

type Expression = Extract<LessonBoard, { kind: "expression" }>;

export type Token = {
  id: string;
  text: string;
  isOperator: boolean;
  /** Counts the operators that are left, from the left. */
  at: number;
  x: number;
  isShown: boolean;
};

const GAP = 5;
const OPERATOR_WIDTH = 44;
const DIGIT_WIDTH = 25;

const widthOf = (text: string, isOperator: boolean) =>
  isOperator ? OPERATOR_WIDTH : text.length * DIGIT_WIDTH;

/**
 * Every number and sign of the whole lesson with its place after `done` moves.
 * Used ones wait on top of their result, so they seem to melt into it, and a
 * result waits where its sign stands.
 */
export const placeTokens = (
  { numbers, operators, moves }: Expression,
  done: number,
  width: number,
): { tokens: Token[]; k: number } => {
  const texts: Record<string, string> = {};
  const heirs: Record<string, string> = {};
  const signs: Record<string, string> = {};
  let row: string[] = [];
  numbers.forEach((value, index) => {
    if (index) {
      texts[`o${index - 1}`] = operators[index - 1];
      row.push(`o${index - 1}`);
    }
    texts[`n${index}`] = String(value);
    row.push(`n${index}`);
  });
  let shown = row;
  moves.forEach(({ at, result }, index) => {
    const id = `r${index}`;
    const used = row.slice(at * 2, at * 2 + 3);
    texts[id] = String(result);
    signs[id] = used[1];
    used.forEach((part) => (heirs[part] = id));
    row = [...row.slice(0, at * 2), id, ...row.slice(at * 2 + 3)];
    if (index < done) shown = row;
  });

  const isOperator = (id: string) => id.startsWith("o");
  const sizes = shown.map((id) => widthOf(texts[id], isOperator(id)));
  const total = sizes.reduce((a, b) => a + b, 0) + GAP * (shown.length - 1);
  // A long expression is drawn smaller rather than cut off.
  const k = Math.min(1, (width - 24) / total);
  const places: Record<string, number> = {};
  let x = width / 2 - (total * k) / 2;
  shown.forEach((id, index) => {
    places[id] = x + (sizes[index] * k) / 2;
    x += (sizes[index] + GAP) * k;
  });
  const placeOf = (id: string): number => {
    if (id in places) return places[id];
    const next = Number(id.slice(1)) >= done && id.startsWith("r");
    const other = next ? signs[id] : heirs[id];
    return other ? placeOf(other) : width / 2;
  };

  return {
    k,
    tokens: Object.keys(texts).map((id) => ({
      id,
      text: texts[id],
      isOperator: isOperator(id),
      at: isOperator(id) ? shown.filter(isOperator).indexOf(id) : -1,
      x: placeOf(id),
      isShown: id in places,
    })),
  };
};
