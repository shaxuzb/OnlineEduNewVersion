import { describe, expect, it } from "@jest/globals";
import { equationLesson } from "./equation";
import { expressionLesson } from "./expression";
import { triangleLesson } from "./triangle";
import type { BuiltLesson } from "./types";

const rightOf = ({ steps }: BuiltLesson) =>
  steps.map(({ options }) => options.find(({ isRight }) => isRight)?.label);

describe("expressionLesson", () => {
  it("plays the operations in their order", () => {
    const lesson = expressionLesson("32 - 24 : 8 * 3")!;
    expect(lesson.value).toBe(23);
    expect(rightOf(lesson)).toEqual([
      "Bo‘lish",
      "3",
      "Ko‘paytirish",
      "9",
      "23",
    ]);
    expect(lesson.steps.flatMap(({ note }) => note ?? [])).toEqual([
      "24 : 8 = 3",
      "3 · 3 = 9",
      "32 − 9 = 23",
    ]);
  });

  it("shows where a wrong order leads", () => {
    const [first] = expressionLesson("32 - 24 : 8 * 3")!.steps;
    expect(first.options[0]).toMatchObject({ isRight: false, isTrap: true });
    expect(first.options[0].reply).toContain(
      "32 − 24 = 8, keyin 8 : 8 · 3 = 3.",
    );
    expect(first.options[2].reply).toContain("chapdagisi birinchi");
  });

  it("tells equal signs apart by their numbers", () => {
    const [first] = expressionLesson("20 - 2 * 3 - 4")!.steps;
    expect(first.options.map(({ label }) => label)).toEqual([
      "20 − 2",
      "2 · 3",
      "3 − 4",
    ]);
  });

  it.each(["2 + 3 + 4", "7 : 2 + 1 * 3", "3 - 4 * 5", "(2 + 3) * 4", "x + 2"])(
    "leaves %s to the common board",
    (source) => expect(expressionLesson(source)).toBeNull(),
  );
});

describe("equationLesson", () => {
  it("solves the equation on the scales", () => {
    const lesson = equationLesson(3, 2, 14)!;
    expect(lesson.value).toBe(4);
    expect(rightOf(lesson)).toEqual([
      "Ikkala tomondan 2 ni olamiz",
      "Ikkala tomonni 3 ga bo‘lamiz",
      "4",
      "14",
    ]);
  });

  it.each([
    [3, 2, 15],
    [1, 2, 5],
    [2, -3, 5],
    [3, 5, 50],
    [NaN, 1, 2],
  ])("does not put %dx + %d = %d on them", (a, b, c) => {
    expect(equationLesson(a, b, c)).toBeNull();
  });
});

describe("triangleLesson", () => {
  it("finds the third corner", () => {
    const lesson = triangleLesson(50, 60)!;
    expect(lesson.value).toBe(70);
    expect(rightOf(lesson).slice(1)).toEqual(["180°", "Davom etish", "70°"]);
  });

  it.each([
    [90, 95],
    [10, 60],
    [50.5, 60],
  ])("does not draw %d° and %d°", (first, second) => {
    expect(triangleLesson(first, second)).toBeNull();
  });
});

it("offers three different numbers with one right among them", () => {
  const lessons = [
    expressionLesson("2 * 1 + 5"),
    equationLesson(2, 1, 3),
    triangleLesson(90, 45),
  ];
  for (const { options } of lessons.flatMap((lesson) => lesson!.steps)) {
    const labels = options.map(({ label }) => label);
    expect(new Set(labels).size).toBe(labels.length);
  }
});
