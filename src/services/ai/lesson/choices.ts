import type { LessonOption } from "./types";

type NumberChoices = {
  right: number;
  /** In order of how likely the mistake is; unusable ones are skipped. */
  wrong: number[];
  unit?: string;
  onRight: string;
  onWrong: (value: number) => string;
};

/** Three numbers to choose from, smallest first. */
export const numberChoices = ({
  right,
  wrong,
  unit = "",
  onRight,
  onWrong,
}: NumberChoices): LessonOption[] => {
  const others = [
    ...new Set([...wrong, right + 1, right + 2, right + 3]),
  ].filter((value) => value >= 0 && value !== right && Number.isInteger(value));
  return [right, ...others.slice(0, 2)]
    .sort((a, b) => a - b)
    .map((value) => ({
      id: String(value),
      label: `${value}${unit}`,
      isRight: value === right,
      reply: value === right ? onRight : onWrong(value),
    }));
};
