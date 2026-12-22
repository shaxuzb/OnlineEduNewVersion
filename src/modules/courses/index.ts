import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Subject themes, lesson page and lesson notes. Loaded on first navigation, so opening the app stays cheap. */
export const coursesScreens = {
  SubjectScreen: (): Screen => require("./screens/SubjectScreen").default,
  LessonDetail: (): Screen => require("./screens/LessonDetailScreen").default,
  ThemeAbstract: (): Screen => require("./screens/ThemeAbstractScreen").default,
};
