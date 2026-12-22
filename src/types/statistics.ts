export interface SubjectStatistic {
  subjectId: number;
  subjectCode: string;
  subjectName: string;
  correctSum: number;
  totalSum: number;
  percent: number;
}

export interface StatisticsResponse extends Array<SubjectStatistic> {}

export interface ChapterThemeStatistic {
  id: number;
  testId: number;
  name: string;
  chapterId: number;
  ordinalNumber: number;
  stateId: number;
  state: string;
  percent: number;
  isSolved: boolean;
  isLocked: boolean;
}

export interface ChapterWithThemesStatistic {
  id: number;
  name: string;
  ordinalNumber: number;
  subjectId: number;
  subject: string;
  stateId: number;
  state: string;
  themes: ChapterThemeStatistic[];
}

export interface ThemeTestStatisticWrongAnswers {
  subTestNo: number;
  dbQuestionNumber: number;
  partLabel: string;
  questionNumber: number;
}

export interface ThemeTestStatistic {
  testId: number;
  name: string;
  score: number;
  percent: number;
  ordinalNumber: number;
  correct: number;
  wrong: number;
  total: number;
  wrongOrUnsolvedNumbers: ThemeTestStatisticWrongAnswers[];
}
