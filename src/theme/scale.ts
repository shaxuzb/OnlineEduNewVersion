import { Dimensions } from "react-native";

/** Width the design is drawn at. */
const DESIGN_WIDTH = 390;
/** Tablets stop scaling here, so controls never look blown up. */
const MAX_SCALED_WIDTH = 520;
/** Share of the width difference that sizes follow. */
const SCALE_FACTOR = 0.6;

const { width, height } = Dimensions.get("window");
const shortSide = Math.min(width, height, MAX_SCALED_WIDTH);
const ratio = 1 + (shortSide / DESIGN_WIDTH - 1) * SCALE_FACTOR;

/** Converts a design size to this device. Use it for every size and font. */
export const s = (size: number) => Math.round(size * ratio * 2) / 2;
