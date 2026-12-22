import type { ToneKey } from "@/src/theme";
import type { AdminSubscription } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (value: number) => String(value).padStart(2, "0");

/** "2026-12-22" in the phone's own time zone. */
export const toDateParam = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** The time today, "Kecha", or the date: when a conversation last moved. */
export const formatThreadTime = (
  value: string | null,
  now = new Date(),
): string => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  if (toDateParam(date) === toDateParam(now)) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (toDateParam(date) === toDateParam(yesterday)) return "Kecha";
  const day = `${pad(date.getDate())}.${pad(date.getMonth() + 1)}`;
  return date.getFullYear() === now.getFullYear()
    ? day
    : `${day}.${date.getFullYear()}`;
};

const PERIOD_UNITS: Record<string, string> = {
  DAY: "kun",
  MONTH: "oy",
  YEAR: "yil",
};

export const formatPeriod = (value: number, unit: string) =>
  `${value} ${PERIOD_UNITS[unit?.toUpperCase()] ?? unit}`;

/** Whole days until the end, never below zero. */
export const getDaysLeft = (endAt: string, now = new Date()): number => {
  const end = new Date(endAt).getTime();
  if (Number.isNaN(end)) return 0;
  return Math.max(0, Math.ceil((end - now.getTime()) / DAY_MS));
};

const STATUS_TONES: Record<number, ToneKey> = {
  1: "amber",
  2: "green",
  3: "red",
};

export const getStatusTone = (statusId: number): ToneKey =>
  STATUS_TONES[statusId] ?? "blue";

/** The running subscription first, then the rest from the newest. */
export const splitSubscriptions = (subscriptions: AdminSubscription[]) => {
  const current = subscriptions.find((item) => item.isActiveNow) ?? null;
  const history = subscriptions
    .filter((item) => item !== current)
    .sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt));
  return { current, history };
};
