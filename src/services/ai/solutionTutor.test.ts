import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";

jest.mock("./tutorConfig", () => ({ geminiApiKey: "test-key" }));

import {
  cleanText,
  explainSolution,
  solutionPrompt,
  splitChain,
} from "./solutionTutor";

const reply = (answer: string, extra: object = {}) => ({
  ok: true,
  status: 200,
  json: async () => ({
    candidates: [
      {
        content: {
          parts: [
            {
              text: JSON.stringify({
                found: true,
                question: "Hisoblang",
                steps: [
                  {
                    title: "Bo'lish",
                    text: "24 ni 8 ga bo'lamiz",
                    formulas: ["$24 : 8 = 3$", ""],
                    easier: "",
                  },
                ],
                answer,
                ...extra,
              }),
            },
          ],
        },
      },
    ],
  }),
});
const question = { place: "3-savol", correctAnswer: "C" };

describe("explainSolution", () => {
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

  it("shows a solution that arrives at the key's answer", async () => {
    fetchMock.mockResolvedValue(reply("C"));
    const { steps } = await explainSolution("BOOK", question);
    expect(steps).toEqual([
      {
        title: "Bo‘lish",
        text: "24 ni 8 ga bo‘lamiz",
        formulas: ["24 : 8 = 3"],
        easier: "",
      },
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not tell the tutor what the key says", async () => {
    fetchMock.mockResolvedValue(reply("12345"));
    await explainSolution("BOOK", { ...question, correctAnswer: "12345" });
    expect(String(fetchMock.mock.calls[0][1].body)).not.toContain("12345");
    expect(solutionPrompt("3-savol")).toContain("3-savolni topib");
  });

  it("solves again after a wrong answer", async () => {
    fetchMock
      .mockResolvedValueOnce(reply("A"))
      .mockResolvedValueOnce(reply("C"));
    const onRetry = jest.fn();
    await explainSolution("BOOK", question, onRetry);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("never shows a solution with another answer", async () => {
    fetchMock.mockResolvedValue(reply("A"));
    await expect(explainSolution("BOOK", question)).rejects.toMatchObject({
      code: "unsure",
    });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("says that the question is not in the book", async () => {
    fetchMock.mockResolvedValue(reply("", { found: false, steps: [] }));
    await expect(explainSolution("BOOK", question)).rejects.toMatchObject({
      code: "notFound",
    });
  });

  it("goes on when a model is busy", async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce(reply("C"));
    await expect(explainSolution("BOOK", question)).resolves.toBeTruthy();
  });

  it("stops at once without the internet", async () => {
    fetchMock.mockRejectedValue(new Error("Network request failed"));
    await expect(explainSolution("BOOK", question)).rejects.toMatchObject({
      code: "network",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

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
    ["to'g'ri", "to‘g‘ri"],
    [undefined, ""],
  ])("turns %s into plain text", (value, text) => {
    expect(cleanText(value)).toBe(text);
  });
});
