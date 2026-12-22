import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Results by subject, theme and test. Loaded on first navigation, so opening the app stays cheap. */
export const statisticsScreens = {
  Statistika: (): Screen => require("./screens/StatisticsScreen").default,
  StatistikaDetail: (): Screen =>
    require("./screens/SubjectStatisticsScreen").default,
  StatistikaDetailTest: (): Screen =>
    require("./screens/TestStatisticsScreen").default,
};
