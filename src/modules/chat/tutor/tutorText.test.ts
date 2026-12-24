import { describe, expect, it } from "@jest/globals";
import { parseTutorText } from "./tutorText";

const text = (value: string, bold = false) => ({ text: value, bold });

describe("parseTutorText", () => {
  it("draws a formula between the text around it", () => {
    expect(
      parseTutorText("Ag‘daramiz:\n$$\\frac{3}{4}$$\nDavom eting."),
    ).toEqual([
      { type: "text", runs: [text("Ag‘daramiz:")] },
      { type: "formula", math: "\\frac{3}{4}" },
      { type: "text", runs: [text("Davom eting.")] },
    ]);
  });

  it("draws an equation the tutor put on its own line", () => {
    expect(parseTutorText("$$2x + 6 - 4 = 10$$")).toEqual([
      { type: "formula", math: "2x + 6 - 4 = 10" },
    ]);
  });

  it("keeps simple marked math inside the sentence", () => {
    expect(parseTutorText("Demak, $24 : 8 = 3$ bo‘ladi.")).toEqual([
      { type: "text", runs: [text("Demak, 24 : 8 = 3 bo‘ladi.")] },
    ]);
  });

  it("shows bold words and hides other markdown", () => {
    expect(parseTutorText("## Qoida\n* **Avval** bo‘lish")).toEqual([
      {
        type: "text",
        runs: [text("Qoida\n• "), text("Avval", true), text(" bo‘lish")],
      },
    ]);
  });

  it("does not turn a lone minus or star into a list or bold text", () => {
    expect(parseTutorText("32 − 9 = 23, 3 * 3 = 9")).toEqual([
      { type: "text", runs: [text("32 − 9 = 23, 3 * 3 = 9")] },
    ]);
  });
});
