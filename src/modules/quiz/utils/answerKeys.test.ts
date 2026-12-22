import {
  formatClock,
  getSubTestNumbers,
  groupBySubTest,
  toCertificateSubmission,
} from "./answerKeys";

const keys = [
  { dbQuestionNumber: 7, subTestNo: 2 },
  { dbQuestionNumber: 1, subTestNo: 1 },
  { dbQuestionNumber: 1, subTestNo: 1 },
];

describe("answer keys", () => {
  it("lists sub-tests once, in order", () => {
    expect(getSubTestNumbers(keys)).toEqual([1, 2]);
  });

  it("groups keys by sub-test", () => {
    expect(groupBySubTest(keys)).toEqual([
      ["1", [keys[1], keys[2]]],
      ["2", [keys[0]]],
    ]);
  });

  it("sends part 0 for single-part questions and the part number otherwise", () => {
    const answer = { subTestNo: 1, selectedOption: "A" };
    expect(
      toCertificateSubmission(keys, [
        { ...answer, questionId: 7, partIndex: 3 },
        { ...answer, questionId: 1, partIndex: 2 },
        { ...answer, questionId: 1, partIndex: 0, selectedOption: null },
      ]),
    ).toEqual([
      { questionNumber: 7, subTestNo: 1, partIndex: 0, answer: "A" },
      { questionNumber: 1, subTestNo: 1, partIndex: 2, answer: "A" },
      { questionNumber: 1, subTestNo: 1, partIndex: 1, answer: "" },
    ]);
  });

  it("formats the countdown", () => {
    expect(formatClock(2.5 * 60 * 60)).toBe("02:30:00");
    expect(formatClock(61)).toBe("00:01:01");
  });
});
