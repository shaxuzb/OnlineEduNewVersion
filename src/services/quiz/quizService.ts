import { $axiosPrivate } from "../api/AxiosService";
import {
  QuizResult,
  QuizResultData,
  QuizResultsResponse,
  QuizResultHistoryResponse,
} from "@/src/types";
import { normalizeMockTest } from "./mockTestUtils";
import {
  normalizeThemeTest,
  QuizAttemptSubmission,
  SafeMockTest,
  SafeThemeTest,
  toLegacyQuizSubmission,
} from "./quizAttemptUtils";

/**
 * The latest result comes as a list, a single one as an object. Both become a
 * list, so the results and solution screens read them the same way.
 */
const toResultList = (
  data: QuizResultData | QuizResultData[] | null | undefined,
): QuizResultsResponse => {
  const list = Array.isArray(data) ? data : data?.id ? [data] : [];
  return list.map((item) => ({ ...item, answers: item.answers ?? [] }));
};

/** The book of a theme or certificate test. */
export const getThemeTestPdfPath = (testId: number) =>
  `theme-test/${testId}/pdf`;

export const quizService = {
  getThemeTest: async (testId: number): Promise<SafeThemeTest> => {
    const response = await $axiosPrivate.get(`/theme-test/${testId}`);
    return normalizeThemeTest(response.data);
  },

  getTestPdf: async (testId: number): Promise<Blob> => {
    const response = await $axiosPrivate.get(`/theme-test/${testId}/pdf`, {
      responseType: "blob",
    });
    return response.data;
  },

  getMockTest: async (mockTestId: number): Promise<SafeMockTest> => {
    const response = await $axiosPrivate.get(`/mock-tests/${mockTestId}`);
    return normalizeMockTest(response.data);
  },

  getMockTestPdf: async (mockTestId: number): Promise<Blob> => {
    const response = await $axiosPrivate.get(`/mock-tests/${mockTestId}/pdf`, {
      responseType: "blob",
    });
    return response.data;
  },

  getMockTestAnswerPdf: async (mockTestId: number): Promise<Blob> => {
    const response = await $axiosPrivate.get(
      `/mock-tests/${mockTestId}/answer-pdf`,
      { responseType: "blob" },
    );
    return response.data;
  },

  submitTestResults: async (
    submissionData: QuizAttemptSubmission,
    userId: number,
  ): Promise<QuizResult> => {
    // Temporary backend compatibility: the server should derive userId from JWT claims.
    const response = await $axiosPrivate.post(
      "/theme-test-results",
      toLegacyQuizSubmission(submissionData, userId),
    );
    return response.data;
  },

  submitMockTestResults: async (
    submissionData: QuizAttemptSubmission,
    userId: number,
  ): Promise<QuizResult> => {
    // Temporary backend compatibility: the server should derive userId from JWT claims.
    const response = await $axiosPrivate.post(
      "/mock-test-results",
      toLegacyQuizSubmission(submissionData, userId),
    );
    return response.data;
  },

  getQuizResults: async (
    userId: number,
    themeId: number,
    signal?: AbortSignal,
  ): Promise<QuizResultsResponse> => {
    const response = await $axiosPrivate.get(
      `/theme-test-results?userId=${userId}&themeId=${themeId}`,
      { signal },
    );
    return response.data;
  },

  /** One attempt from the history. */
  getQuizResultById: async (
    resultId: number,
    signal?: AbortSignal,
  ): Promise<QuizResultsResponse> => {
    const response = await $axiosPrivate.get(
      `/theme-test-results/${resultId}`,
      { signal },
    );
    return toResultList(response.data);
  },

  getMockQuizResultById: async (
    resultId: number,
    signal?: AbortSignal,
  ): Promise<QuizResultsResponse> => {
    const response = await $axiosPrivate.get(`/mock-test-results/${resultId}`, {
      signal,
    });
    return toResultList(response.data);
  },

  getQuizResultsHistory: async (
    userId: number,
    themeId: number,
  ): Promise<QuizResultHistoryResponse> => {
    const response = await $axiosPrivate.get(
      `/theme-test-results/history?userId=${userId}&themeId=${themeId}`,
    );
    return response.data;
  },

  getMockQuizResults: async (
    userId: number,
    mockTestId: number,
    signal?: AbortSignal,
  ): Promise<QuizResultsResponse> => {
    const response = await $axiosPrivate.get(
      `/mock-test-results?userId=${userId}&mockTestId=${mockTestId}`,
      { signal },
    );
    return response.data;
  },

  getMockQuizResultsHistory: async (
    userId: number,
    mockTestId: number,
  ): Promise<QuizResultHistoryResponse> => {
    const response = await $axiosPrivate.get(
      `/mock-test-results/history?userId=${userId}&mockTestId=${mockTestId}`,
    );
    return response.data;
  },
};
