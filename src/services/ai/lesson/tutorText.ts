export const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ";
const superscript = (power: string) =>
  [...power].map((sign) => SUPERSCRIPTS["0123456789-n".indexOf(sign)]).join("");

/** Plain Uzbek text: right apostrophes, no LaTeX left by accident. */
export const cleanText = (value: unknown): string =>
  typeof value !== "string"
    ? ""
    : value
        .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2")
        .replace(/\\sqrt\{([^{}]*)\}/g, "√$1")
        .replace(/\\pi\b/g, "π")
        .replace(/\\(?:cdot|times)\b/g, "·")
        .replace(/\^(?:\{(-?\d+|n)\}|\((-?\d+|n)\)|(\d+|n\b))/g, (_, a, b, c) =>
          superscript(a ?? b ?? c),
        )
        .replace(/([oOgG])['’`ʻ]/g, "$1‘")
        .replace(/[$`]|\*\*/g, "")
        .replace(/'/g, "’")
        .replace(/\s+/g, " ")
        .trim();

export const cleanFormula = (value: unknown): string =>
  typeof value !== "string"
    ? ""
    : value
        .replace(/\$/g, "")
        .replace(/°/g, "^\\circ ")
        .replace(/√(\d+)/g, "\\sqrt{$1}")
        // Written without a backslash, a function came out as a product.
        .replace(
          /(?<![\\a-zA-Z{])(sin|cos|tg|ctg|log|ln|lg)(?![a-z])/g,
          (name) =>
            name === "tg" || name === "ctg"
              ? `\\operatorname{${name}}`
              : `\\${name} `,
        )
        // Our decimal comma is not a pause between two numbers.
        .replace(/(\d),(\d)/g, "$1{,}$2")
        .trim();

/** Splits at the equality signs that are not inside brackets. */
export const equalityParts = (formula: string): string[] => {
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
      start = at + 1;
    }
  }
  return [...parts, formula.slice(start).trim()];
};

/** "a = b = c" on two lines: a long chain would shrink to fit the screen. */
export const splitChain = (formula: string): string[] => {
  const [first, second, ...rest] = equalityParts(formula);
  if (!rest.length || /\\(?:begin|left)\b/.test(formula)) return [formula];
  return [`${first} = ${second}`, ...rest.map((part) => `= ${part}`)];
};
