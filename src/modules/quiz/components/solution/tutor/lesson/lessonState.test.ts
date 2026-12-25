import { describe, expect, it } from "@jest/globals";
import { expressionLesson } from "@/src/services/ai/lesson/expression";
import { triangleLesson } from "@/src/services/ai/lesson/triangle";
import type { Lesson } from "@/src/services/ai/lesson/types";
import {
  createReducer,
  firstState,
  LessonAction,
  lessonLines,
  lessonScore,
} from "./lessonState";

const INTRO = "Boshladik";
const play = (lesson: Lesson, ...actions: (LessonAction | string)[]) => {
  const reduce = createReducer(lesson, INTRO);
  const states = [firstState(INTRO)];
  for (const action of actions) {
    states.push(
      reduce(
        states[states.length - 1],
        typeof action === "string" ? { type: "pick", id: action } : action,
      ),
    );
  }
  return states;
};
const last = <T>(items: T[]) => items[items.length - 1];
const order = expressionLesson("32 - 24 : 8 * 3")!;
const triangle = triangleLesson(50, 60)!;

describe("lesson", () => {
  it("is finished by the right moves", () => {
    const end = last(play(order, "1", "3", "1", "9", "23"));
    expect(end).toMatchObject({ step: 5, mood: "yes", say: order.win });
    expect(lessonScore(order, end.missed)).toEqual({ total: 5, right: 5 });
  });

  it("keeps a mistake on the board until it is taken back", () => {
    const trapped = last(play(order, "0", "1"));
    expect(trapped).toMatchObject({ step: 0, trap: "0", mood: "oops" });
    const back = last(play(order, "0", { type: "takeBack" }, "1"));
    expect(back).toMatchObject({ step: 1, trap: null, missed: [0] });
  });

  it("counts a question once, however often it was missed", () => {
    const { missed } = last(play(order, "2", "2", { type: "hint" }, "1", "4"));
    expect(missed).toEqual([0, 1]);
  });

  it("collects the corners in any order, each once", () => {
    const states = play(triangle, "c", "c", "a", "b");
    expect(states[2]).toBe(states[1]);
    expect(states[1].collected).toEqual(["c"]);
    expect(last(states)).toMatchObject({ step: 1, collected: [] });
    expect(last(states).say).toContain("Bu necha gradus?");
  });

  it("looks back at a move and returns", () => {
    const review = { type: "review", note: 0 } as const;
    const states = play(order, "1", "3", review, "1", {
      type: "review",
      note: null,
    });
    expect(states[3]).toMatchObject({ review: 0, step: 2 });
    expect(states[3].say).toContain("24 : 8 = 3");
    expect(states[4]).toBe(states[3]);
    expect(last(states)).toMatchObject({ review: null, step: 2 });
  });

  it("starts over", () => {
    expect(last(play(order, "0", { type: "restart" }))).toMatchObject({
      step: 0,
      trap: null,
      missed: [],
      say: INTRO,
    });
  });
});

describe("lessonLines", () => {
  it.each([
    ["expression", order],
    ["triangle", triangle],
  ])("has a recording for all that is said: %s", (_, lesson) => {
    const lines = lessonLines(lesson, INTRO).flat();
    expect(new Set(lines).size).toBe(lines.length);

    // Every option of every step, with a hint and a look back at each.
    const said = new Set<string>();
    const reduce = createReducer(lesson, INTRO);
    let state = firstState(INTRO);
    const note = (action: LessonAction) => {
      const next = reduce(state, action);
      said.add(next.say);
      return next;
    };
    said.add(state.say);
    while (state.step < lesson.steps.length) {
      const step = lesson.steps[state.step];
      if (step.hint) note({ type: "hint" });
      for (const { id, isRight } of step.options) {
        if (isRight) continue;
        const wrong = note({ type: "pick", id });
        if (wrong.trap) said.add(reduce(wrong, { type: "takeBack" }).say);
      }
      const seen = note({ type: "review", note: 0 });
      if (lesson === order) {
        said.add(reduce(seen, { type: "review", note: null }).say);
      }
      for (const { id, isRight } of step.options) {
        if (isRight) state = note({ type: "pick", id });
      }
    }
    if (lesson === triangle) said.delete("Darsga qaytdik. Davom etamiz.");
    expect([...said].filter((line) => !lines.includes(line))).toEqual([]);
  });
});
