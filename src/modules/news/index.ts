import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** News feed. Loaded on first navigation, so opening the app stays cheap. */
export const newsScreens = {
  News: (): Screen => require("./screens/NewsScreen").default,
};
