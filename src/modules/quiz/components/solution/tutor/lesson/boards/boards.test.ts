import { describe, expect, it } from "@jest/globals";
import { expressionLesson } from "@/src/services/ai/lesson/expression";
import { dotScene, MAX_DOTS } from "./dots";
import { placeTokens } from "./tokens";
import { anglesOf, dragTop, drawTriangle } from "./triangleShape";

describe("dotScene", () => {
  it.each([
    [24, ":", 8, 24, 8],
    [3, "·", 3, 9, 3],
    [32, "−", 9, 32, 0],
    [12, "+", 9, 21, 0],
  ] as const)("lays out %d %s %d", (left, sign, right, dots, boxes) => {
    const scene = dotScene(left, sign, right)!;
    expect(scene.dots).toHaveLength(dots);
    expect(scene.boxes).toHaveLength(boxes);
    for (const { x, y } of scene.dots) {
      expect(x).toBeGreaterThan(8);
      expect(x).toBeLessThan(350);
      expect(y).toBeGreaterThan(8);
      expect(y).toBeLessThan(180);
    }
  });

  it("marks what is taken away", () => {
    const { dots } = dotScene(32, "−", 9)!;
    expect(dots.filter(({ tone }) => tone === "gone")).toHaveLength(9);
  });

  it("leaves large numbers without a picture", () => {
    expect(dotScene(MAX_DOTS + 1, "−", 2)).toBeNull();
    expect(dotScene(60, ":", 5)).toBeNull();
  });
});

describe("placeTokens", () => {
  const board = expressionLesson("32 - 24 : 8 * 3")!.board;
  if (board.kind !== "expression") throw new Error("Wrong board");
  const shownAfter = (done: number) =>
    placeTokens(board, done, 358)
      .tokens.filter(({ isShown }) => isShown)
      .sort((a, b) => a.x - b.x)
      .map(({ text }) => text)
      .join(" ");

  it("shows the expression after each move", () => {
    expect([0, 1, 2, 3].map(shownAfter)).toEqual([
      "32 − 24 : 8 · 3",
      "32 − 3 · 3",
      "32 − 9",
      "23",
    ]);
  });

  it("lets used numbers melt into their result", () => {
    const { tokens } = placeTokens(board, 1, 358);
    const xOf = (id: string) => tokens.find((token) => token.id === id)!.x;
    expect(xOf("n1")).toBe(xOf("r0"));
    expect(xOf("o1")).toBe(xOf("r0"));
  });
});

describe("triangle", () => {
  it.each([
    [50, 60],
    [120, 30],
    [30, 125],
    [75, 75],
    [20, 20],
  ])("draws %d° and %d° true to size", (first, second) => {
    const triangle = drawTriangle(first, second);
    expect(anglesOf(triangle)).toEqual({
      first,
      second,
      third: 180 - first - second,
    });
    for (const { x, y } of [triangle.a, triangle.b, triangle.c]) {
      expect(x).toBeGreaterThanOrEqual(58);
      expect(x).toBeLessThanOrEqual(300);
      expect(y).toBeGreaterThanOrEqual(30);
    }
  });

  it("keeps the top within reach while it is dragged", () => {
    const { a, b, c } = dragTop(drawTriangle(50, 60), 900, -900);
    expect(c.x).toBeLessThan(b.x);
    expect(c.x).toBeGreaterThan(a.x);
    expect(c.y).toBe(26);
  });
});
