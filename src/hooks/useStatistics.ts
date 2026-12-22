import { useQuery } from "@tanstack/react-query";
import { statisticsService } from "@/src/services/statistics/statisticsService";
import {
  ChapterWithThemesStatistic,
  StatisticsResponse,
  ThemeTestStatistic,
} from "@/src/types";
import { statisticsKeys } from "./statisticsKeys";

/**
 * Custom hook to fetch subject statistics
 */
export const useStatistics = (userId: number) => {
  return useQuery<StatisticsResponse, Error>({
    queryKey: statisticsKeys.subjects(userId),
    queryFn: ({ signal }) =>
      statisticsService.getSubjectStatistics(userId, signal),
    enabled: Boolean(userId),
  });
};
export const useThemeStatistics = (userId: number, subjectId: number) => {
  return useQuery<ChapterWithThemesStatistic[], Error>({
    queryKey: statisticsKeys.themes(userId, subjectId),
    queryFn: ({ signal }) =>
      statisticsService.getThemeStatistics(userId, subjectId, signal),
    enabled: Boolean(userId && subjectId),
  });
};
export const useSubjectTestStatistics = (
  userId: number,
  subjectId: number,
  testId: number,
  enabled = true,
) => {
  return useQuery<ThemeTestStatistic, Error>({
    queryKey: statisticsKeys.test(userId, subjectId, testId),
    queryFn: ({ signal }) =>
      statisticsService.getTestStatistics(userId, subjectId, testId, signal),
    enabled: enabled && Boolean(userId && subjectId && testId),
  });
};

// Backward-compatible alias for existing consumers.
export const useThemeTestStatistics = useSubjectTestStatistics;
