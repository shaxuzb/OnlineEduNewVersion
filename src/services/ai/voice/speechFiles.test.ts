import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";

const mockSpeech = jest.fn<(model: string, body: any) => Promise<string>>();
const mockFiles = new Set<string>();
jest.mock("../geminiRequest", () => {
  class TutorError extends Error {
    code: string;
    constructor(code: string) {
      super(code);
      this.code = code;
    }
  }
  return {
    TutorError,
    requestSpeech: (model: string, body: unknown) => mockSpeech(model, body),
  };
});
jest.mock("./speechCuts", () => ({
  cutSpeech: (sound: string, lengths: number[]) =>
    lengths.map(() => ({ base64: sound, seconds: 1 })),
}));
jest.mock("expo-file-system", () => ({
  cacheDirectory: "cache/",
  EncodingType: { Base64: "base64" },
  getInfoAsync: async () => ({ exists: true }),
  readDirectoryAsync: async () => [...mockFiles],
  writeAsStringAsync: async (path: string) =>
    void mockFiles.add(path.split("/").pop()!),
}));

import { TutorError } from "../geminiRequest";
import { prepareSpeech, SpeechFiles } from "./speechFiles";

const isAbout = (body: any, line: string) =>
  body.contents[0].parts[0].text.includes(line);

describe("prepareSpeech", () => {
  let ready: string[] = [];
  const onReady = (files: SpeechFiles) => ready.push(...Object.keys(files));

  beforeEach(() => {
    jest.useFakeTimers();
    mockSpeech.mockReset();
    mockFiles.clear();
    ready = [];
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("asks for each line once and then plays it from the phone", async () => {
    mockSpeech.mockResolvedValue("sound");
    await prepareSpeech([["salom", "xayr"], ["davom"]], onReady);
    expect(ready.sort()).toEqual(["davom", "salom", "xayr"]);
    expect(mockSpeech).toHaveBeenCalledTimes(2);

    await prepareSpeech([["salom", "xayr"], ["davom"]], onReady);
    expect(mockSpeech).toHaveBeenCalledTimes(2);
    expect(ready).toHaveLength(6);
  });

  it("waits and asks again when the limit is reached", async () => {
    mockSpeech
      .mockRejectedValueOnce(new TutorError("limit"))
      .mockRejectedValueOnce(new TutorError("limit"))
      .mockResolvedValue("sound");
    const done = prepareSpeech([["salom"]], onReady);
    await jest.advanceTimersByTimeAsync(20_000);
    await done;
    expect(ready).toEqual(["salom"]);
    expect(mockSpeech).toHaveBeenCalledTimes(3);
  });

  it("does not ask again when the lesson is opened twice", async () => {
    mockSpeech.mockResolvedValue("sound");
    await Promise.all([
      prepareSpeech([["salom"]], onReady),
      prepareSpeech([["salom"]], onReady),
    ]);
    expect(ready).toEqual(["salom", "salom"]);
    expect(mockSpeech).toHaveBeenCalledTimes(1);
  });

  it("keeps the lines it has when the others cannot be read", async () => {
    mockSpeech.mockImplementation(async (_, body) => {
      if (isAbout(body, "davom")) throw new TutorError("network");
      return "sound";
    });
    await prepareSpeech([["salom"], ["davom"]], onReady);
    expect(ready).toEqual(["salom"]);
    // Without the internet there is nothing to wait for.
    expect(mockSpeech).toHaveBeenCalledTimes(2);
  });
});
