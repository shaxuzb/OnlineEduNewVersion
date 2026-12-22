/** The player is always dark, whatever the app theme is. */
export const VIDEO = {
  accent: "#4A8BFF",
  track: "rgba(255, 255, 255, 0.24)",
  buffered: "rgba(255, 255, 255, 0.38)",
  scrim: "rgba(4, 12, 40, 0.78)",
  scrimEnd: "rgba(4, 12, 40, 0)",
  panel: "rgba(13, 24, 62, 0.96)",
  /**
   * Nearly invisible fill. Android gives a touch to the picture behind a
   * button when the button has no background at all.
   */
  touch: "rgba(255, 255, 255, 0.01)",
} as const;
