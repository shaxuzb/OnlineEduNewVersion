import { describe, expect, it } from "@jest/globals";
import { isSameAnswer, toNumber } from "./sameAnswer";

describe("isSameAnswer", () => {
  it.each([
    ["B", "B"],
    ["B) 23", "b"],
    ["(C)", "C"],
    ["0,8", "\\frac{4}{5}"],
    ["4/5", "\\frac45"],
    ["16√105", "16\\sqrt{105}"],
    ["\\frac{\\pi}{12}", "π/12"],
    ["AB = 26", "26"],
    ["$-14$", "−14"],
    ["1\\frac{7}{8}", "\\frac{15}{8}"],
    ["60^\\circ", "60"],
    ["\\left(2;\\,3\\right)", "(2; 3)"],
  ])("takes %s for %s", (answer, key) => {
    expect(isSameAnswer(answer, key)).toBe(true);
  });

  it.each([
    ["D", "C"],
    ["", "C"],
    ["Bilmayman", "B"],
    ["", ""],
    ["8", "7"],
    ["7 yoki 8", "7"],
    ["2x + 1", "2x + 2"],
    ["0,33", "\\frac{1}{3}"],
    ["2 sm", "3"],
  ])("does not take %s for %s", (answer, key) => {
    expect(isSameAnswer(answer, key)).toBe(false);
  });
});

describe("toNumber", () => {
  it.each([
    ["2^{-2}", 0.25],
    ["\\sqrt[3]{8}", 2],
    ["\\sqrt[3]{-8}", -2],
    ["\\frac{1+\\sqrt{9}}{2}", 2],
    ["3(2+1)", 9],
    ["2\\frac{\\pi}{4}", Math.PI / 2],
    ["-3^2", -9],
    ["\\sin\\frac{\\pi}{2}", 1],
    ["\\sin 30^\\circ", 0.5],
    ["\\sin(180^{\\circ} - 30°)", 0.5],
    ["\\sin 150° + \\cos 60°", 1],
    ["180° - 50°", 130],
  ])("reads %s", (math, value) => {
    expect(toNumber(math)).toBeCloseTo(value, 10);
  });

  it.each([
    "x",
    "(2;3)",
    "1/0",
    "\\frac{1}",
    "",
    "\\sin 2 \\cdot 30°",
    "x <= 5",
  ])("gives up on %s", (math) => {
    expect(toNumber(math)).toBeNull();
  });
});
