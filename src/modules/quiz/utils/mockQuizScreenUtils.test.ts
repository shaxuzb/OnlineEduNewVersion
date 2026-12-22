/// <reference types="jest" />

import { AnswerKey } from "@/src/types";
import {
  buildMockSubmissionAnswers,
  getMockSubTestNumbers,
  getMockTestAnswers,
} from "./mockQuizScreenUtils";

const answerKeys: AnswerKey[] = [
  {
    id: 1,
    questionNumber: 1,
    dbQuestionNumber: 101,
    partIndex: 0,
    subTestNo: 1,
    partLabel: null,
    correctAnswer: "A",
    testPhotos: [],
    answerType: 1,
    options: '["A","B"]',
    points: 1,
    videoFileId: null,
  },
  {
    id: 2,
    questionNumber: 1,
    dbQuestionNumber: 201,
    partIndex: 0,
    subTestNo: 2,
    partLabel: null,
    correctAnswer: "B",
    testPhotos: [],
    answerType: 1,
    options: '["A","B"]',
    points: 1,
    videoFileId: null,
  },
];

describe("mock quiz screen utilities", () => {
  it("groups answer keys and exposes sorted sub-test numbers", () => {
    expect(getMockTestAnswers(answerKeys, 2)).toEqual([answerKeys[1]]);
    expect(getMockSubTestNumbers(answerKeys)).toEqual([1, 2]);
  });

  it("builds the mock result request from confirmed answers", () => {
    expect(
      buildMockSubmissionAnswers(answerKeys, {
        101: { selectedOption: "A", subTestNo: 1 },
        201: { selectedOption: null, subTestNo: 2 },
      }),
    ).toEqual([
      {
        questionNumber: 101,
        subTestNo: 1,
        partIndex: 0,
        answer: "A",
      },
    ]);
  });
});
