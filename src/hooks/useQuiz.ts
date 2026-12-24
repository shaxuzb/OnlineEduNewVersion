import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { preloadProtectedPdf } from "@/src/services/media/protectedPdfFile";
import {
  getThemeTestPdfPath,
  quizService,
} from "@/src/services/quiz/quizService";
import { QuizAttemptSubmission } from "@/src/services/quiz/quizAttemptUtils";
import { useAuth } from "@/src/context/AuthContext";

export const quizKeys = {
  themeTest: (testId: number) => ["themeTest", testId] as const,
  mockTest: (mockTestId: number) => ["mockTest", mockTestId] as const,
  testPdf: (testId: number) => ["testPdf", testId] as const,
  quizResults: (userId: number, themeId: number) =>
    ["quizResults", userId, themeId] as const,
  quizResultById: (resultId: number) =>
    ["quizResults", "attempt", resultId] as const,
  mockQuizResultById: (resultId: number) =>
    ["mockQuizResults", "attempt", resultId] as const,
  quizResultsHistory: (userId: number, themeId: number) =>
    ["quizResultsHistory", userId, themeId] as const,
  mockQuizResults: (userId: number, mockTestId: number) =>
    ["mockQuizResults", userId, mockTestId] as const,
  mockQuizResultsHistory: (userId: number, mockTestId: number) =>
    ["mockQuizResultsHistory", userId, mockTestId] as const,
};

export function useThemeTest(testId: number) {
  return useQuery({
    queryKey: quizKeys.themeTest(testId),
    queryFn: () => quizService.getThemeTest(testId),
    enabled: !!testId,
  });
}

/**
 * Called while the user still chooses how to take the test: its questions and
 * its book are then ready, or on their way, when the screen opens. Resolves
 * when both are over; never rejects, the screen itself shows what failed.
 */
export function usePreloadThemeTest() {
  const queryClient = useQueryClient();
  return useCallback(
    (testId: number) =>
      Promise.all([
        queryClient.prefetchQuery({
          queryKey: quizKeys.themeTest(testId),
          queryFn: () => quizService.getThemeTest(testId),
        }),
        preloadProtectedPdf(getThemeTestPdfPath(testId)),
      ]),
    [queryClient],
  );
}

export function useMockTest(mockTestId: number) {
  return useQuery({
    queryKey: quizKeys.mockTest(mockTestId),
    queryFn: () => quizService.getMockTest(mockTestId),
    enabled: !!mockTestId,
  });
}

export function useTestPdf(testId: number) {
  return useQuery({
    queryKey: quizKeys.testPdf(testId),
    queryFn: () => quizService.getTestPdf(testId),
    enabled: !!testId,
  });
}

export function useCurrentUserId(): number | null {
  const { user } = useAuth();
  return user?.id || null;
}

export function useSubmitTestResults() {
  const queryClient = useQueryClient();
  const userId = useCurrentUserId();

  return useMutation({
    mutationFn: (submissionData: QuizAttemptSubmission) => {
      if (!userId) {
        return Promise.reject(new Error("Authenticated user is required"));
      }
      return quizService.submitTestResults(submissionData, userId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["quizResults"] });
      queryClient.invalidateQueries({ queryKey: ["quizResultsHistory"] });
      queryClient.invalidateQueries({
        queryKey: quizKeys.themeTest(variables.testId),
      });
    },
  });
}

export function useSubmitMockTestResults() {
  const queryClient = useQueryClient();
  const userId = useCurrentUserId();

  return useMutation({
    mutationFn: (submissionData: QuizAttemptSubmission) => {
      if (!userId) {
        return Promise.reject(new Error("Authenticated user is required"));
      }
      return quizService.submitMockTestResults(submissionData, userId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["mockQuizResults"] });
      queryClient.invalidateQueries({ queryKey: ["mockQuizResultsHistory"] });
      queryClient.invalidateQueries({
        queryKey: quizKeys.mockTest(variables.testId),
      });
    },
  });
}

/** The latest result of a theme, or the attempt picked in the history. */
export function useQuizResults(
  userId: number,
  themeId: number,
  resultId?: number,
) {
  return useQuery({
    queryKey: resultId
      ? quizKeys.quizResultById(resultId)
      : quizKeys.quizResults(userId, themeId),
    queryFn: ({ signal }) =>
      resultId
        ? quizService.getQuizResultById(resultId, signal)
        : quizService.getQuizResults(userId, themeId, signal),
    enabled: resultId ? true : !!userId && !!themeId,
  });
}

export function useMockQuizResults(
  userId: number,
  mockTestId: number,
  resultId?: number,
) {
  return useQuery({
    queryKey: resultId
      ? quizKeys.mockQuizResultById(resultId)
      : quizKeys.mockQuizResults(userId, mockTestId),
    queryFn: ({ signal }) =>
      resultId
        ? quizService.getMockQuizResultById(resultId, signal)
        : quizService.getMockQuizResults(userId, mockTestId, signal),
    enabled: resultId ? true : !!userId && !!mockTestId,
  });
}

export function useQuizResultsHistory(userId: number, themeId: number) {
  return useQuery({
    queryKey: quizKeys.quizResultsHistory(userId, themeId),
    queryFn: () => quizService.getQuizResultsHistory(userId, themeId),
    enabled: !!userId && !!themeId,
    staleTime: 60 * 1000,
  });
}

export function useMockQuizResultsHistory(userId: number, mockTestId: number) {
  return useQuery({
    queryKey: quizKeys.mockQuizResultsHistory(userId, mockTestId),
    queryFn: () => quizService.getMockQuizResultsHistory(userId, mockTestId),
    enabled: !!userId && !!mockTestId,
    staleTime: 60 * 1000,
  });
}
