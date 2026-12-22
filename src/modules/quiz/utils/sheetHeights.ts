const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Heights of the answer sheet for a screen of this height. Both leave the
 * test book in view, on a 568 pt phone as well as on a tablet.
 */
export const getSheetHeights = (stageHeight: number) => {
  const compact = Math.round(clamp(stageHeight * 0.46, 270, 470));
  const tall = Math.round(clamp(stageHeight * 0.74, compact, 860));
  return { compact, tall };
};

export type SheetRest = "tall" | "compact" | "closed";

/**
 * Where a released sheet settles. `offset` is how far it is pulled down from
 * its tall position; a flick carries it further in the same direction.
 */
export const getSheetRest = (
  offset: number,
  velocity: number,
  compact: number,
  tall: number,
): SheetRest => {
  "worklet";
  const projected = offset + velocity * 0.18;
  const compactOffset = tall - compact;
  if (projected < compactOffset / 2) return "tall";
  if (projected < compactOffset + compact * 0.4) return "compact";
  return "closed";
};
