import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Bookmarked lessons. Loaded on first navigation, so opening the app stays cheap. */
export const savedScreens = {
  Save: (): Screen => require("./screens/SavedScreen").default,
};
