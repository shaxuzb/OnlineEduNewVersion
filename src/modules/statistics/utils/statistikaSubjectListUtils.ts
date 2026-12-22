import { ChapterThemeStatistic, ChapterWithThemesStatistic } from "@/src/types";

export type StatisticsSubjectSection = {
  key: string;
  title: string;
  data: ChapterThemeStatistic[];
};

/** Chapters without any test have nothing to show, so they are left out. */
export const buildStatisticsSections = (
  chapters?: ChapterWithThemesStatistic[],
): StatisticsSubjectSection[] =>
  (chapters ?? [])
    .filter((chapter) => chapter.themes?.length > 0)
    .map((chapter) => ({
      key: `chapter-${chapter.id}`,
      title: `${chapter.ordinalNumber}-bob. ${chapter.name}`,
      data: chapter.themes,
    }));

export const getStatisticsThemeKey = (theme: ChapterThemeStatistic): string =>
  `theme-${theme.id}`;
