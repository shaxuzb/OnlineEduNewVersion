import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Theme exercises, mock tests and certificate tests. Loaded on first navigation, so opening the app stays cheap. */
export const quizScreens = {
  QuizScreen: (): Screen => require("./screens/QuizScreen").default,
  QuizResults: (): Screen => require("./screens/QuizResultsScreen").default,
  QuizSolution: (): Screen => require("./screens/QuizSolutionScreen").default,
  QuizResultsHistorySertificate: (): Screen =>
    require("./screens/QuizHistoryScreen").default,
  MockQuizScreen: (): Screen => require("./screens/MockQuizScreen").default,
  MockQuizResults: (): Screen =>
    require("./screens/MockQuizResultsScreen").default,
  MockQuizSolution: (): Screen =>
    require("./screens/MockQuizSolutionScreen").default,
  MockQuizResultsHistory: (): Screen =>
    require("./screens/MockQuizHistoryScreen").default,
  QuizScreenSertificate: (): Screen =>
    require("./screens/CertificateQuizScreen").default,
  QuizResultsSertificate: (): Screen =>
    require("./screens/CertificateQuizResultsScreen").default,
  QuizSolutionSertificate: (): Screen =>
    require("./screens/CertificateQuizSolutionScreen").default,
};
