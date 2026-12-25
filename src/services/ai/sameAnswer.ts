/**
 * Compares the tutor's answer with the answer key. The tutor never sees the
 * key: told a wrong one, it agreed with it.
 */

const CHOICE = /^[A-F]$/;
const ANGLE_FUNCTIONS = /^(?:sin|cos|tan|tg)$/;
const FUNCTIONS: Record<string, (value: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  tg: Math.tan,
  ln: Math.log,
  lg: Math.log10,
};

/** One spelling for the signs that both sides write differently. */
const tidy = (answer: string) =>
  answer
    .replace(/\$|\\(?:left|right|displaystyle|mathrm|operatorname)\b/g, "")
    .replace(/\\[,;:! ]|~/g, "")
    .replace(/\\[dt]frac/g, "\\frac")
    .replace(/\{,\}/g, ",")
    .replace(/[−–]/g, "-")
    .replace(/\\(?:cdot|times)|[·×*]/g, "\\cdot ")
    .replace(/π/g, "\\pi ")
    .replace(/√\s*(\d+|\([^()]*\))/g, "\\sqrt{$1}")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/\^\s*(?:\\circ|\{\s*\\circ\s*\})/g, "°")
    .trim()
    .replace(/\.$/, "");

/** "x = 5" and "5" are the same answer. */
const valueOf = (answer: string) => {
  const parts = tidy(answer).split("=");
  return parts[parts.length - 1].trim();
};

const TOKEN = /\\[a-zA-Z]+|\d+(?:[.,]\d+)?|\S/g;

/** The number behind an answer, or null when it is not a plain number. */
export const toNumber = (answer: string): number | null => {
  // "x <= 5" is a range: its last side alone says nothing.
  if (/[<>≤≥≠]/.test(answer)) return null;
  const tokens = valueOf(answer).match(TOKEN) ?? [];
  let at = 0;
  let degrees = 0;
  let isRadian = false;
  const fail = (): never => {
    throw new Error("Not a number");
  };
  const expect = (token: string) => (tokens[at] === token ? at++ : fail());

  /** `{…}`, or the single sign that LaTeX takes without braces. */
  const group = (): number => {
    if (tokens[at] === "{") {
      at++;
      const value = sum();
      expect("}");
      return value;
    }
    // "\frac12" is one half: each digit is an argument of its own.
    if (/^\d{2,}$/.test(tokens[at] ?? "")) {
      const digits = tokens[at];
      tokens.splice(at, 1, digits[0], digits.slice(1));
    }
    return atom();
  };

  const atom = (): number => {
    const token = tokens[at++];
    if (token === undefined) return fail();
    if (/^\d/.test(token)) return Number(token.replace(",", "."));
    if (token === "(" || token === "{") {
      const value = sum();
      expect(token === "(" ? ")" : "}");
      return value;
    }
    if (token === "\\pi") return Math.PI;
    if (token === "e") return Math.E;
    if (token === "\\frac") {
      const top = group();
      return top / group();
    }
    if (token === "\\sqrt") {
      let root = 2;
      if (tokens[at] === "[") {
        at++;
        root = sum();
        expect("]");
      }
      const value = group();
      return root % 2 === 1 && value < 0
        ? -Math.pow(-value, 1 / root)
        : Math.pow(value, 1 / root);
    }
    const compute = FUNCTIONS[token.slice(1)];
    if (!token.startsWith("\\") || !compute) return fail();
    if (!ANGLE_FUNCTIONS.test(token.slice(1))) return compute(power());
    const before = degrees;
    const angle = power();
    if (degrees === before) {
      isRadian = true;
      return compute(angle);
    }
    degrees = before;
    return compute((angle * Math.PI) / 180);
  };

  const power = (): number => {
    const base = atom();
    if (tokens[at] === "°") {
      at++;
      degrees++;
    }
    if (tokens[at] !== "^") return base;
    at++;
    if (tokens[at] === "-") {
      at++;
      return Math.pow(base, -group());
    }
    return Math.pow(base, group());
  };

  /** "1\frac{7}{8}" is a mixed number, not a product. */
  const isMixed = () =>
    /^\d+$/.test(tokens[at - 1] ?? "") &&
    /^\\frac(?:\{\d+\}\{\d+\}|\d{2}(?!\d))/.test(
      tokens.slice(at, at + 7).join(""),
    );

  const product = (): number => {
    let value = power();
    while (at < tokens.length) {
      const token = tokens[at];
      if (token === "\\cdot") {
        at++;
        value *= power();
      } else if (token === ":" || token === "/") {
        at++;
        value /= power();
      } else if (token === "\\frac" && isMixed()) {
        value += atom();
      } else if (/^[\\({\d]/.test(token)) {
        value *= power();
      } else break;
    }
    return value;
  };

  const sum = (): number => {
    const isNegative = tokens[at] === "-";
    if (isNegative || tokens[at] === "+") at++;
    let value = isNegative ? -product() : product();
    while (tokens[at] === "+" || tokens[at] === "-") {
      const isMinus = tokens[at++] === "-";
      value += isMinus ? -product() : product();
    }
    return value;
  };

  try {
    const value = sum();
    // "sin 2 · 30°": it is not clear how far the angle goes.
    if (isRadian && degrees) return null;
    return at === tokens.length && Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
};

/** Whether both answers are the same. When in doubt, they are not. */
export const isSameAnswer = (answer: string, key: string): boolean => {
  const choice = tidy(key).toUpperCase();
  if (CHOICE.test(choice)) {
    return (
      tidy(answer)
        .match(/^\(?([A-Fa-f])(?![\p{L}\d])/u)?.[1]
        .toUpperCase() === choice
    );
  }
  // The degree sign is often left out of one of them.
  const mine = valueOf(answer).replace(/[\s°]+/g, "");
  const right = valueOf(key).replace(/[\s°]+/g, "");
  if (!mine || !right) return false;
  if (mine === right) return true;

  const a = toNumber(answer);
  const b = toNumber(key);
  if (a === null || b === null) return false;
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
};
