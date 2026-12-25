import { describe, expect, it } from "@jest/globals";
import { cleanFormula, cleanText, splitChain } from "./tutorText";

describe("splitChain", () => {
  it.each([
    ["a = 9", ["a = 9"]],
    ["9 + 7 = 8 + 8 = 16", ["9 + 7 = 8 + 8", "= 16"]],
    ["\\sqrt{x=1} = 2", ["\\sqrt{x=1} = 2"]],
  ])("breaks %s", (formula, lines) => {
    expect(splitChain(formula)).toEqual(lines);
  });
});

describe("cleanText", () => {
  it.each([
    ["$\\frac{1}{2}$ qismi", "1/2 qismi"],
    ["\\sqrt{3} va x^2", "√3 va x²"],
    ["32^3 · 8^12, 2^{-4} va 3^n", "32³ · 8¹², 2⁻⁴ va 3ⁿ"],
    ["2^(n-1)", "2^(n-1)"],
    ["to'g'ri", "to‘g‘ri"],
    [undefined, ""],
  ])("turns %s into plain text", (value, text) => {
    expect(cleanText(value)).toBe(text);
  });
});

describe("cleanFormula", () => {
  it.each([
    ["$h = 4,8$", "h = 4{,}8"],
    ["√34", "\\sqrt{34}"],
    ["sin 30°", "\\sin  30^\\circ"],
    ["\\cos x", "\\cos x"],
    [null, ""],
  ])("writes %s as LaTeX", (value, formula) => {
    expect(cleanFormula(value)).toBe(formula);
  });
});
