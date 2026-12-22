export interface ChapterTheme {
  id: number;
  name: string;
  chapterId: number;
  ordinalNumber: number;
  description: string | null; // API typo kept as-is
  content: string | null;
  stateId: number;
  percent: number;
  hasAccess: boolean;
  price: number;
  state: string;
  isLocked?: boolean; // Custom property for locked state
  chapter: string;
  hasAbstractFile: boolean;
  hasAnswerVideos: boolean;
  hasTestPdf: boolean;
  questionsWithPhotoCount: number;
  questionsWithVideoCount: number;
  subject: string;
  subjectId: number;
  testFileName: string;
  testId: number;
  totalQuestionCount: number;
  video: string;
}

export interface ChapterWithThemes {
  id: number;
  name: string;
  percent: number;
  ordinalNumber: number;
  subjectId: number;
  subject: string;
  stateId: number;
  state: string;
  hasAccess: boolean;
  themes: ChapterTheme[];
}

export interface MockTestChapter {
  id: number;
  name: string;
  ordinalNumber: number;
  subjectId: number;
  subject: string;
  subjectCode: string;
  subjectType: string;
  stateId: number;
  state: string;
  themes: [];
  itemType: "MOCK_TEST";
  isMockTest: true;
  mockTestId: number;
  mockTestName: string;
  mockTestQuestionCount: number;
  hasMockTestPdf: boolean;
  hasMockTestAnswerPdf: boolean;
  hasAccess: boolean;
  themeUnitPrice: number;
  themesCount: number;
  paidThemesCount: number;
  price: number;
  percent: number;
}

export type SubjectChapter = ChapterWithThemes | MockTestChapter;

export interface ThemesByChapterResponse {
  count: number;
  results: SubjectChapter[];
}

export interface ThemeDetail {
  id: number;
  name: string;
  chapterId: number;
  subjectId: number;
  testId: number;
  ordinalNumber: number;
  description: string | null;
  content: string | null;
  chapter: string;
  subject: string;
  stateId: number;
  state: string;
  video: {
    id: number;
    fileId: string;
    stateId: number;
    state: string;
  };
  features: { code: string }[];
}
