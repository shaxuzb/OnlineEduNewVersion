import { numberChoices } from "./choices";
import type {
  BuiltLesson,
  LessonOption,
  LessonStep,
  Move,
  Operator,
} from "./types";

const MAX_NUMBER = 999;
const NAMES: Record<Operator, string> = {
  "+": "Qo‘shish",
  "−": "Ayirish",
  "·": "Ko‘paytirish",
  ":": "Bo‘lish",
};
const SIGNS: Record<string, Operator> = {
  "+": "+",
  "-": "−",
  "−": "−",
  "–": "−",
  "*": "·",
  "·": "·",
  "×": "·",
  ":": ":",
  "/": ":",
};

type Expression = { numbers: number[]; operators: Operator[] };

const isStrong = (operator: Operator) => operator === "·" || operator === ":";

/** "32 - 24 : 8 * 3" as numbers and signs; null for anything harder. */
export const parseExpression = (source: string): Expression | null => {
  const clean = source
    .replace(/\\(?:cdot|times)/g, "·")
    .replace(/\\div/g, ":")
    .replace(/[\s$]/g, "");
  if (!/^\d+(?:[-+−–*·×:/]\d+){2,4}$/.test(clean)) return null;
  return {
    numbers: clean.match(/\d+/g)!.map(Number),
    operators: clean.match(/\D/g)!.map((sign) => SIGNS[sign]),
  };
};

const compute = (left: number, operator: Operator, right: number) =>
  operator === "+"
    ? left + right
    : operator === "−"
      ? left - right
      : operator === "·"
        ? left * right
        : left / right;

const isShowable = (value: number) =>
  Number.isInteger(value) && value >= 0 && value <= MAX_NUMBER;

/** The expression after one of its operations is done. */
export const applyMove = (
  { numbers, operators }: Expression,
  at: number,
): Expression => ({
  numbers: [
    ...numbers.slice(0, at),
    compute(numbers[at], operators[at], numbers[at + 1]),
    ...numbers.slice(at + 2),
  ],
  operators: operators.filter((_, index) => index !== at),
});

/** Multiplication and division first, then from left to right. */
const nextOperation = ({ operators }: Expression) =>
  Math.max(0, operators.findIndex(isStrong));

const write = ({ numbers, operators }: Expression) =>
  numbers
    .map((value, at) => (at ? `${operators[at - 1]} ${value}` : `${value}`))
    .join(" ");

const wrongResults = ({ left, operator, right, result }: Move): number[] => {
  if (operator === "·") return [left * (right - 1), left * (right + 1)];
  if (operator === ":") return [result - 1, result + 1];
  return result >= 20 ? [result - 2, result + 10] : [result - 1, result + 2];
};

const HINTS: Record<Operator, (move: Move) => string> = {
  "+": ({ left, right }) =>
    `${left} ustiga ${right} ni qo‘shing: avval o‘nliklar, keyin birliklar.`,
  "−": ({ left, right }) =>
    `${left} dan ${right} ni bo‘laklab ayirib ko‘ring, shunda oson.`,
  "·": ({ left, right }) => `${left} ni ${right} marta qo‘shib chiqing.`,
  ":": ({ left, right }) =>
    `Qaysi sonni ${right} ga ko‘paytirsak, ${left} chiqadi?`,
};

/** Why another operation comes first. */
const tooEarly = (expression: Expression, at: number): LessonOption => {
  const { operators, numbers } = expression;
  const base = {
    id: String(at),
    label: "",
    isRight: false,
  };
  if (isStrong(operators[at]) || !operators.some(isStrong)) {
    return {
      ...base,
      reply: isStrong(operators[at])
        ? "Yaqin! Bo‘lish va ko‘paytirish teng kuchli, shuning uchun chapdagisi birinchi."
        : "Yaqin! Qo‘shish va ayirish teng kuchli, shuning uchun chapdagisi birinchi.",
    };
  }
  const after = applyMove(expression, at);
  let rest = after;
  while (rest.operators.length) rest = applyMove(rest, nextOperation(rest));
  const first = after.numbers[at];
  if (!isShowable(first) || !isShowable(rest.numbers[0])) {
    return {
      ...base,
      reply: `Hali erta: ${NAMES[operators[at]].toLowerCase()} bo‘lish va ko‘paytirishdan keyin bajariladi.`,
    };
  }
  return {
    ...base,
    isTrap: true,
    reply: `${numbers[at]} ${operators[at]} ${numbers[at + 1]} = ${first}, keyin ${write(after)} = ${rest.numbers[0]}. Tartib buzilsa, javob ham buziladi!`,
  };
};

/** A lesson about the order of operations, or null when it does not fit. */
export const expressionLesson = (source: string): BuiltLesson | null => {
  const start = parseExpression(source);
  // Without two kinds of signs there is no order to learn.
  if (!start || new Set(start.operators.map(isStrong)).size < 2) return null;

  const steps: LessonStep[] = [];
  const moves: Move[] = [];
  const places: { move: number; isChosen: boolean }[] = [];
  let current = start;
  while (current.operators.length) {
    const at = nextOperation(current);
    const operator = current.operators[at];
    const [left, right] = [current.numbers[at], current.numbers[at + 1]];
    const move = {
      at,
      left,
      operator,
      right,
      result: compute(left, operator, right),
    };
    if (![left, right, move.result].every(isShowable)) return null;
    const ask = `${left} ${operator} ${right} nechta bo‘ladi?`;

    if (current.operators.length > 1) {
      const expression = current;
      const isUnique =
        new Set(current.operators).size === current.operators.length;
      steps.push({
        kind: "pick",
        prompt: moves.length ? "Keyingi amal qaysi?" : "Birinchi qaysi amal?",
        hint: current.operators.some(isStrong)
          ? "Avval bo‘lish va ko‘paytirish bajariladi. Ular bir nechta bo‘lsa, chapdagisidan boshlang."
          : "Faqat qo‘shish va ayirish qoldi. Chapdan o‘ngga qarab yuring.",
        options: current.operators.map((sign, index) => ({
          ...(index === at
            ? { id: String(index), isRight: true, reply: `To‘g‘ri! ${ask}` }
            : tooEarly(expression, index)),
          math: isUnique ? sign : undefined,
          label: isUnique
            ? NAMES[sign]
            : `${expression.numbers[index]} ${sign} ${expression.numbers[index + 1]}`,
        })),
      });
      places.push({ move: moves.length, isChosen: false });
    }

    const next = applyMove(current, at);
    const isLast = !next.operators.length;
    steps.push({
      kind: "pick",
      prompt: `${left} ${operator} ${right} = ?`,
      hint: HINTS[operator](move),
      note: `${left} ${operator} ${right} = ${move.result}`,
      options: numberChoices({
        right: move.result,
        wrong: wrongResults(move),
        onRight: isLast ? "" : `Barakalla! Endi ${write(next)} qoldi.`,
        onWrong: () => "Yana bir hisoblab ko‘ring, shoshilmang.",
      }),
    });
    places.push({ move: moves.length, isChosen: true });
    moves.push(move);
    current = next;
  }
  const value = current.numbers[0];
  return {
    board: { kind: "expression", ...start, moves, places },
    steps,
    win: `Topdingiz, ${value}! Avval bo‘lish va ko‘paytirish, keyin qo‘shish va ayirish.`,
    value,
  };
};
