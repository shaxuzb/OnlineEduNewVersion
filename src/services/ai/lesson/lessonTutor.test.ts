import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";

jest.mock("../tutorConfig", () => ({ geminiApiKey: "test-key" }));

import { createLesson, lessonPrompt, parseLesson } from "./lessonTutor";

const option = (text: string, isRight: boolean) => ({
  text,
  isFormula: true,
  isRight,
  reply: `${text} haqida`,
});
const step = {
  prompt: "24 ni 8 ga bo'ling",
  hint: "Qutilarga bo'ling",
  options: [option("3", true), option("4", false), option("2", false)],
  lines: ["$24 : 8 = 3$", ""],
};
const NONE = { kind: "none", expression: "", numbers: [] };
const written = (answer: string, extra: object = {}) =>
  JSON.stringify({
    found: true,
    question: "Hisoblang",
    task: "24 : 8",
    steps: [step],
    win: "Topdingiz!",
    value: "3",
    model: NONE,
    answer,
    ...extra,
  });
const reply = (answer: string, extra?: object) => ({
  ok: true,
  status: 200,
  json: async () => ({
    candidates: [{ content: { parts: [{ text: written(answer, extra) }] } }],
  }),
});
const BOOK = { name: "files/1", uri: "https://files/1" };
const question = { place: "3-savol", correctAnswer: "C" };

describe("createLesson", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn<(url: string, init: RequestInit) => Promise<any>>();

  beforeEach(() => {
    jest.useFakeTimers({ advanceTimers: 100 });
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });
  afterEach(() => {
    jest.useRealTimers();
    global.fetch = originalFetch;
  });

  it("opens a lesson that arrives at the key's answer", async () => {
    fetchMock.mockResolvedValue(reply("C"));
    const lesson = await createLesson(BOOK, question);
    expect(lesson.board).toEqual({
      kind: "formula",
      question: "Hisoblang",
      task: "24 : 8",
      lines: [["24 : 8 = 3"]],
    });
    expect(lesson.steps[0].prompt).toBe("24 ni 8 ga bo‘ling");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("knows the option by its letter or by the answer itself", async () => {
    fetchMock.mockImplementation(async () => reply("2", { letter: "C" }));
    await expect(createLesson(BOOK, question)).resolves.toBeTruthy();
    await expect(
      createLesson(BOOK, { ...question, correctAnswer: "2" }),
    ).resolves.toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not tell the tutor what the key says", async () => {
    fetchMock.mockResolvedValue(reply("12345"));
    await createLesson(BOOK, { ...question, correctAnswer: "12345" });
    expect(String(fetchMock.mock.calls[0][1].body)).not.toContain("12345");
    expect(lessonPrompt("3-savol")).toContain("3-savolni topib");
  });

  it("solves again after a wrong answer", async () => {
    fetchMock
      .mockResolvedValueOnce(reply("A"))
      .mockResolvedValueOnce(reply("C"));
    const onRetry = jest.fn();
    await createLesson(BOOK, question, onRetry);
    expect(onRetry.mock.calls).toEqual([["wrong"]]);
  });

  it("never opens a lesson with another answer", async () => {
    fetchMock.mockResolvedValue(reply("A"));
    await expect(createLesson(BOOK, question)).rejects.toMatchObject({
      code: "unsure",
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("says that the question is not in the book", async () => {
    fetchMock.mockResolvedValue(reply("", { found: false, steps: [] }));
    await expect(createLesson(BOOK, question)).rejects.toMatchObject({
      code: "notFound",
    });
  });

  it("goes on when a model is busy", async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce(reply("C"));
    const onRetry = jest.fn();
    const lesson = createLesson(BOOK, question, onRetry);
    await jest.advanceTimersByTimeAsync(10_000);
    await expect(lesson).resolves.toBeTruthy();
    expect(onRetry.mock.calls).toEqual([["busy"], ["busy"], ["busy"]]);
  });

  it("does not keep the student waiting for a silent service", async () => {
    fetchMock.mockImplementation(
      (_, { signal }) =>
        new Promise((_resolve, reject) =>
          signal!.addEventListener("abort", () => reject(new Error("abort"))),
        ),
    );
    const lesson = createLesson(BOOK, question).catch(({ code }) => code);
    await jest.advanceTimersByTimeAsync(60_000);
    await expect(lesson).resolves.toBe("busy");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("stops at once without the internet", async () => {
    fetchMock.mockRejectedValue(new Error("Network request failed"));
    await expect(createLesson(BOOK, question)).rejects.toMatchObject({
      code: "network",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe("parseLesson", () => {
  const lessonOf = (extra: object) =>
    parseLesson(written("C", extra))?.lesson ?? null;
  const withOptions = (...options: object[]) =>
    lessonOf({ steps: [{ ...step, options }] });

  it("keeps exactly one right option and drops equal wrong ones", () => {
    const lesson = withOptions(
      option("\\frac{1}{2}", true),
      option("0.5", false),
      option("2", false),
    );
    expect(lesson?.steps[0].options.map(({ math }) => math).sort()).toEqual([
      "2",
      "\\frac{1}{2}",
    ]);
  });

  it("tells equations with the same right side apart", () => {
    const lesson = withOptions(
      option("6x - 1 = \\sqrt{13}", true),
      option("6x + 1 = \\sqrt{13}", false),
      option("6x - 1 = 13^{\\frac{1}{2}}", false),
    );
    expect(lesson?.steps[0].options).toHaveLength(2);
  });

  it("tells inequalities with the same right side apart", () => {
    const lesson = withOptions(
      option("x - 1 <= 0", true),
      option("x + 1 <= 0", false),
      option("x - 1 >= 0", false),
    );
    expect(lesson?.steps[0].options).toHaveLength(3);
  });

  it.each([
    ["two right options", [option("3", true), option("4", true)]],
    ["no right option", [option("3", false), option("4", false)]],
    ["nothing to choose from", [option("3", true)]],
  ])("rejects a step with %s", (_, options) => {
    expect(withOptions(...options)).toBeNull();
  });

  it("rejects a line that is not true", () => {
    expect(
      lessonOf({ steps: [{ ...step, lines: ["24 : 8 = 4"] }] }),
    ).toBeNull();
    expect(
      lessonOf({ steps: [{ ...step, lines: ["x = 24 : 8", "3^2 = 9"] }] }),
    ).not.toBeNull();
  });

  it.each(["\\sin 150° = \\sin 30° = \\frac{1}{2}", "\\frac{\\pi}{6} = 30°"])(
    "accepts angles in %s",
    (line) =>
      expect(lessonOf({ steps: [{ ...step, lines: [line] }] })).not.toBeNull(),
  );

  it("does not leave the right option first in every step", () => {
    const lesson = lessonOf({ steps: [step, step, step] });
    const places = lesson!.steps.map(({ options }) =>
      options.findIndex(({ isRight }) => isRight),
    );
    expect(new Set(places).size).toBeGreaterThan(1);
  });

  it("works the lesson out in code when the question allows it", () => {
    const model = { kind: "equation", expression: "", numbers: [3, 2, 14] };
    expect(lessonOf({ model, value: "x = 4" })?.board.kind).toBe("balance");
    // Another answer: the question was read wrongly.
    expect(lessonOf({ model, value: "5" })?.board.kind).toBe("formula");
  });

  it.each([
    ["Hisoblang: 24 : 8", "Hisoblang:"],
    ["24 : 8", "24 : 8"],
    ["24 : 8 ni toping", "24 : 8 ni toping"],
  ])("does not repeat the task in “%s”", (question, shown) => {
    expect(lessonOf({ question })?.board).toMatchObject({ question: shown });
  });

  it("survives broken answers", () => {
    expect(parseLesson("{")).toBeNull();
    expect(parseLesson('{"found":true}')?.lesson).toBeNull();
  });
});
