import type { IllustrationName, ToneKey } from "@/src/theme";

export type TierLook = {
  tone: ToneKey;
  art: IllustrationName;
  /** Text color on the tier's gradient. */
  ink: string;
};

const LOOKS: Record<string, TierLook> = {
  TESTPREMIUM: { tone: "blue", art: "test", ink: "#FFFFFF" },
  STANDART: { tone: "violet", art: "notebook", ink: "#FFFFFF" },
  STANDARD: { tone: "violet", art: "notebook", ink: "#FFFFFF" },
  PREMIUM: { tone: "amber", art: "crown", ink: "#4A2C00" },
};

/** Colors and picture of a subscription tier, by its code. */
export const getTierLook = (code?: string): TierLook =>
  LOOKS[code?.toUpperCase() ?? ""] ?? LOOKS.STANDART;

/** "16.02.2027". */
export const formatDay = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return [date.getDate(), date.getMonth() + 1]
    .map((part) => String(part).padStart(2, "0"))
    .concat(String(date.getFullYear()))
    .join(".");
};
