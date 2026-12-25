import type { Operator } from "@/src/services/ai/lesson/types";

/** More of them would be too small to count. */
export const MAX_DOTS = 40;
const COLUMNS = 8;
const PITCH = 32;
const AREA = { width: 358, height: 184 };
const IN_BOX = 17;

export type DotTone = "plain" | "gone" | "added";
export type Dot = { x: number; y: number; tone: DotTone };
export type DotBox = { x: number; y: number; size: number };
export type DotScene = { dots: Dot[]; boxes: DotBox[] };

const grid = (count: number, toneOf: (index: number) => DotTone): DotScene => {
  const rows = Math.ceil(count / COLUMNS);
  const left = AREA.width / 2 - ((COLUMNS - 1) * PITCH) / 2;
  const top = AREA.height / 2 - ((rows - 1) * PITCH) / 2;
  return {
    boxes: [],
    dots: Array.from({ length: count }, (_, index) => ({
      x: left + (index % COLUMNS) * PITCH,
      y: top + Math.floor(index / COLUMNS) * PITCH,
      tone: toneOf(index),
    })),
  };
};

/** `count` boxes with `inside` dots in each. */
const boxed = (count: number, inside: number): DotScene | null => {
  if (count > 10 || inside > 9 || count * inside > MAX_DOTS || !inside) {
    return null;
  }
  const columns = count <= 4 ? count : Math.ceil(count / 2);
  const rows = Math.ceil(count / columns);
  const size = Math.min(84, AREA.width / columns - 8);
  const boxes = Array.from({ length: count }, (_, index) => ({
    x: AREA.width / 2 + ((index % columns) - (columns - 1) / 2) * (size + 8),
    y:
      AREA.height / 2 +
      (Math.floor(index / columns) - (rows - 1) / 2) * (size + 8),
    size,
  }));
  const across = Math.ceil(Math.sqrt(inside));
  const down = Math.ceil(inside / across);
  return {
    boxes,
    dots: boxes.flatMap((box) =>
      Array.from({ length: inside }, (_, index) => ({
        x: box.x + ((index % across) - (across - 1) / 2) * IN_BOX,
        y: box.y + (Math.floor(index / across) - (down - 1) / 2) * IN_BOX,
        tone: "plain" as const,
      })),
    ),
  };
};

/** One operation as something to count; null when it does not fit. */
export const dotScene = (
  left: number,
  operator: Operator,
  right: number,
): DotScene | null => {
  if (operator === ":") return boxed(right, left / right);
  if (operator === "·") return boxed(left, right);
  const count = operator === "+" ? left + right : left;
  if (!count || count > MAX_DOTS) return null;
  return grid(count, (index) =>
    operator === "+"
      ? index < left
        ? "plain"
        : "added"
      : index < left - right
        ? "plain"
        : "gone",
  );
};

/** A number before anything is done with it. */
export const numberScene = (value: number): DotScene | null =>
  value > 0 && value <= MAX_DOTS ? grid(value, () => "plain") : null;
