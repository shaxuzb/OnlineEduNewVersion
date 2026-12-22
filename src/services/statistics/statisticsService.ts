import { $axiosPrivate } from "../api/AxiosService";
import {
  ChapterWithThemesStatistic,
  StatisticsResponse,
  ThemeTestStatistic,
} from "@/src/types";

/**
 * Statistics are slow to compute on the server. Every call takes the query's
 * `signal`, so leaving a screen cancels its request instead of letting it hold
 * one of the few connections Android opens to the API.
 */
export const statisticsService = {
  getSubjectStatistics: async (
    userId: number,
    signal?: AbortSignal,
  ): Promise<StatisticsResponse> => {
    const { data } = await $axiosPrivate.get<StatisticsResponse>(
      "/stats/subjects",
      { params: { userId }, signal },
    );
    return data;
  },

  getThemeStatistics: async (
    userId: number,
    subjectId: number,
    signal?: AbortSignal,
  ): Promise<ChapterWithThemesStatistic[]> => {
    const { data } = await $axiosPrivate.get<ChapterWithThemesStatistic[]>(
      `/stats/subject/${subjectId}/chapters`,
      { params: { userId }, signal },
    );
    return data;
  },

  getTestStatistics: async (
    userId: number,
    subjectId: number,
    testId: number,
    signal?: AbortSignal,
  ): Promise<ThemeTestStatistic> => {
    const { data } = await $axiosPrivate.get<ThemeTestStatistic>(
      `stats/subjects/${subjectId}/tests/${testId}`,
      { params: { userId }, signal },
    );
    return data;
  },
};
