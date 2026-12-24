import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";

jest.mock("./tutorConfig", () => ({ geminiApiKey: "test-key" }));

import { askTutor, recentTurns, TUTOR_MODELS, TutorTurn } from "./geminiClient";

const ok = (parts: object[]) => ({
  ok: true,
  status: 200,
  json: async () => ({ candidates: [{ content: { parts } }] }),
});
const fail = (status: number) => ({ ok: false, status });
const turns: TutorTurn[] = [{ role: "user", text: "Salom" }];

describe("askTutor", () => {
  const originalFetch = global.fetch;
  const fetchMock = jest.fn<(url: string, init: RequestInit) => Promise<any>>();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("returns the answer without the model's own thoughts", async () => {
    fetchMock.mockResolvedValue(
      ok([{ text: "o‘ylayapman", thought: true }, { text: " Javob " }]),
    );
    await expect(askTutor(turns)).resolves.toBe("Javob");
    expect(fetchMock.mock.calls[0][0]).not.toContain("test-key");
  });

  it.each([503, 429])("asks the light model after a %i", async (status) => {
    fetchMock
      .mockResolvedValueOnce(fail(status))
      .mockResolvedValueOnce(ok([{ text: "Javob" }]));
    await expect(askTutor(turns)).resolves.toBe("Javob");
    expect(fetchMock.mock.calls[1][0]).toContain(TUTOR_MODELS[1]);
  });

  it("asks the next model when the first one is too slow", async () => {
    jest.useFakeTimers();
    fetchMock
      .mockImplementationOnce(
        (_, init) =>
          new Promise((_resolve, reject) =>
            init.signal?.addEventListener("abort", () =>
              reject(new Error("aborted")),
            ),
          ),
      )
      .mockResolvedValueOnce(ok([{ text: "Javob" }]));
    const answer = askTutor(turns);
    await jest.advanceTimersByTimeAsync(20_000);
    await expect(answer).resolves.toBe("Javob");
    jest.useRealTimers();
  });

  it("does not repeat a request with a refused key", async () => {
    fetchMock.mockResolvedValue(fail(403));
    await expect(askTutor(turns)).rejects.toMatchObject({ code: "key" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("reports a lost connection", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));
    await expect(askTutor(turns)).rejects.toMatchObject({ code: "network" });
  });
});

describe("recentTurns", () => {
  it("keeps the latest turns and starts with the student", () => {
    const long: TutorTurn[] = Array.from({ length: 21 }, (_, i) => ({
      role: i % 2 ? "model" : "user",
      text: String(i),
    }));
    const recent = recentTurns(long);
    expect(recent[0].role).toBe("user");
    expect(recent.at(-1)?.text).toBe("20");
    expect(recent.length).toBeLessThanOrEqual(16);
  });
});
