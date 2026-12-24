import { describe, expect, it } from "@jest/globals";
import { questionPlace, questionTitle } from "./questionPlace";

const question = {
  questionNumber: 3,
  dbQuestionNumber: 3,
  subTestNo: 1,
  partLabel: null,
};

describe("questionPlace", () => {
  it("names a question of a single test", () => {
    expect(questionPlace(question, 1)).toBe("3-savol");
    expect(questionTitle(question)).toBe("3-savol");
  });

  it("names a part", () => {
    const part = { ...question, questionNumber: 36, partLabel: "A)" };
    expect(questionPlace(part, 1)).toBe("36-savolning a) qismi");
    expect(questionTitle(part)).toBe("36-savol, a) qismi");
  });

  it("gives both numbers when the tests differ from the book", () => {
    const later = { ...question, subTestNo: 2, dbQuestionNumber: 13 };
    expect(questionPlace(later, 3)).toContain("2-test bo‘limidagi 3-savol");
    expect(questionPlace(later, 3)).toContain("13-savol");
  });
});
