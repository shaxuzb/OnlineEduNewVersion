export type Point = { x: number; y: number };
export type Triangle = { a: Point; b: Point; c: Point; radius: number };

const FLOOR = 200;
const MAX_WIDTH = 240;
const MAX_HEIGHT = 166;
const CENTER = 179;
const RADIUS = 46;

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const degrees = (value: number) => (value * 180) / Math.PI;

/** The largest triangle with these corners that fits on the board. */
export const drawTriangle = (first: number, second: number): Triangle => {
  const cotFirst = 1 / Math.tan(radians(first));
  const cotSecond = 1 / Math.tan(radians(second));
  const height = 1 / (cotFirst + cotSecond);
  // An obtuse corner puts the top outside the base.
  const top = height * cotFirst;
  const from = Math.min(0, top);
  const to = Math.max(1, top);
  const scale = Math.min(MAX_WIDTH / (to - from), MAX_HEIGHT / height);
  const left = CENTER - ((from + to) / 2) * scale;
  return {
    a: { x: left, y: FLOOR },
    b: { x: left + scale, y: FLOOR },
    c: { x: left + top * scale, y: FLOOR - height * scale },
    radius: Math.min(RADIUS, scale * 0.34, height * scale * 0.55),
  };
};

/** Whole degrees at the three corners; they always make 180 together. */
export const anglesOf = ({ a, b, c }: Triangle) => {
  const first = Math.round(degrees(Math.atan2(a.y - c.y, c.x - a.x)));
  const second = Math.round(degrees(Math.atan2(b.y - c.y, b.x - c.x)));
  return { first, second, third: 180 - first - second };
};

/** Where the top may be dragged: every corner stays wide enough to read. */
export const dragTop = (triangle: Triangle, x: number, y: number): Triangle => {
  const { a, b } = triangle;
  const inset = (b.x - a.x) * 0.2;
  return {
    ...triangle,
    c: {
      x: Math.max(a.x + inset, Math.min(b.x - inset, x)),
      y: Math.max(26, Math.min(FLOOR - 90, y)),
    },
  };
};

export const pointAt = (angle: number, radius: number): Point => ({
  x: radius * Math.cos(radians(angle)),
  y: -radius * Math.sin(radians(angle)),
});

/** A slice around the middle of a box `2 * radius` wide. */
export const slicePath = (from: number, to: number, radius: number) => {
  const start = pointAt(from, radius);
  const end = pointAt(to, radius);
  const at = ({ x, y }: Point) =>
    `${(x + radius).toFixed(1)} ${(y + radius).toFixed(1)}`;
  return `M${radius} ${radius}L${at(start)}A${radius} ${radius} 0 0 0 ${at(end)}Z`;
};
