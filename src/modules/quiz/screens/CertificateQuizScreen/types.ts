export interface LocalQuizAnswer {
  answerKeyId: number;
  questionId: number;
  partIndex: number;
  selectedOption: string | null;
  subTestNo: number;
  isConfirmed: boolean;
}

export interface ModalQuestionRow {
  type: "question";
  key: string;
  subTestNo: number;
  dbQuestionNumber: number;
  questionNumber: number;
  answerType: number;
  options: string[];
  parts: { answerKeyId: number; partIndex: number; partLabel: string | null }[];
}
