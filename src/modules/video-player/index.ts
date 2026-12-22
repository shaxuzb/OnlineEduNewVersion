import type { ComponentType } from "react";

type Screen = ComponentType<any>;

/** Protected lesson video player. Loaded on first navigation, so opening the app stays cheap. */
export const videoPlayerScreens = {
  VideoPlayer: (): Screen => require("./screens/VideoPlayerScreen").default,
};
