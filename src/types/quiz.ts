export interface AnswerKey {
  id: number;
  questionNumber: number;
  dbQuestionNumber: number;
  partIndex: number;
  subTestNo: number;
  partLabel: string | null;
  correctAnswer: string;
  testPhotos: {
    fileId: string;
    relativePath: string;
  }[];
  answerType: number; // 0 for text, 1 for multiple choice
  options: string | null; // JSON string of options array
  points: number;
  videoFileId: string | null;
}

export interface ThemeTest {
  id: number;
  themeId: number;
  fileName: string;
  originalName: string;
  questionCount: number;
  testTypeId: number;

  answerKeys: AnswerKey[];
}

export interface MockTest {
  id: number;
  subjectId: number;
  name: string;
  originalName?: string;
  questionCount: number;
  chapters: { id: number; name: string }[];
  answerKeys: AnswerKey[];
  hasAccess: boolean;
  hasTestPdf: boolean;
  hasAnswerPdf: boolean;
}

export interface QuizAnswer {
  questionNumber: number;
  partIndex: number;
  answer: string;
}

export interface QuizSubmissionRequest {
  testId: number;
  userId: number;
  answers: QuizAnswer[];
}

export interface QuizResult {
  id?: number;
  testId: number;
  userId: number;
  score?: number;
  totalQuestions?: number;
  correctAnswers?: number;
  percentage?: number;
  completedAt?: string;
}

export interface QuizResultAnswer {
  questionNumber: number;
  dbQuestionNumber: number;
  answerFileId: string;
  partLabel: string;
  photos: {
    fileId: string;
    relativePath: string;
  }[];
  answerKeyId: number;
  partIndex: number;
  answer: string;
  subTestNo: number;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface QuizResultData {
  id: number;
  testId: number;
  userId: number;
  percent: number;
  maxScore: number;
  answers: QuizResultAnswer[];
  score: number;
  totalQuestionsCount: number;
  correctQuestionsCount: number;
  wrongQuestionsCount: number;
  degree: string;
  resultMessage: string;
  isNationalSubject: boolean;
  isSolved: boolean;
}

export interface QuizResultsResponse extends Array<QuizResultData> {}

export interface QuizResultHistoryItem {
  id: number;
  testId: number;
  testName: string;
  userId: number;
  createdAt: string;
  score: number;
  maxScore: number;
  percent: number;
  totalQuestionsCount: number;
  correctQuestionsCount: number;
  wrongQuestionsCount: number;
  degree: string;
  resultMessage: string;
  isNationalSubject: boolean;
}

export interface QuizResultHistoryResponse extends Array<QuizResultHistoryItem> {}
