import { describe, expect, it } from "@jest/globals";
import { cutSpeech, wavHeader } from "./speechCuts";

const RATE = 24_000;

/** Seconds of tone (positive) and silence (negative), as base64. */
const record = (...parts: number[]) =>
  Buffer.concat(
    parts.map((seconds) => {
      const part = Buffer.alloc(Math.round(Math.abs(seconds) * RATE) * 2);
      for (let at = 0; seconds > 0 && at < part.length; at += 2) {
        part.writeInt16LE(Math.round(6000 * Math.sin(at / 7)), at);
      }
      return part;
    }),
  ).toString("base64");

describe("cutSpeech", () => {
  it("cuts at the longest pauses and keeps short ones inside a line", () => {
    const sound = record(-0.3, 1, -0.4, 1, -1.5, 2, -1.2, 1, -0.5);
    const lines = cutSpeech(sound, [30, 30, 15])!;
    expect(lines.map(({ seconds }) => Math.round(seconds * 10) / 10)).toEqual([
      2.6, 2.2, 1.2,
    ]);
  });

  it("writes files that a player can open", () => {
    const [line] = cutSpeech(record(1, -1, 1), [15, 15])!;
    const file = Buffer.from(line.base64, "base64");
    expect(file.toString("latin1", 0, 4)).toBe("RIFF");
    expect(file.readUInt32LE(4)).toBe(file.length - 8);
    expect(file.toString("latin1", 46, 50)).toBe("data");
    expect(file.readUInt32LE(50)).toBe(file.length - 54);
    expect(wavHeader(0)).not.toContain("=");
  });

  it("refuses a recording that does not match the lines", () => {
    expect(cutSpeech(record(2), [15, 15])).toBeNull();
    expect(cutSpeech(record(0.2, -1, 4, -1, 1), [40, 15, 15])).toBeNull();
    expect(cutSpeech(record(-2), [15])).toBeNull();
  });
});
