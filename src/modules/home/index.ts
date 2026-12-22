import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Home tab. Loaded on first navigation, so opening the app stays cheap. */
export const homeScreens = {
  CoursesList: (): Screen => require("./screens/HomeScreen").default,
};
