/// <reference types="jest" />

import type { AdminSubscription } from "../types";
import {
  formatPeriod,
  formatThreadTime,
  getDaysLeft,
  splitSubscriptions,
  toDateParam,
} from "./adminFormat";

const now = new Date(2026, 11, 22, 15, 0);
const at = (...parts: [number, number, number, number, number]) =>
  new Date(...parts).toISOString();

describe("admin formatting", () => {
  it("sends the local calendar day, also right after midnight", () => {
    expect(toDateParam(new Date(2026, 0, 5, 0, 10))).toBe("2026-01-05");
  });

  it("shortens the time of the last message", () => {
    expect(formatThreadTime(at(2026, 11, 22, 9, 5), now)).toBe("09:05");
    expect(formatThreadTime(at(2026, 11, 21, 23, 59), now)).toBe("Kecha");
    expect(formatThreadTime(at(2026, 10, 3, 12, 0), now)).toBe("03.11");
    expect(formatThreadTime(at(2025, 10, 3, 12, 0), now)).toBe("03.11.2025");
    expect(formatThreadTime(null, now)).toBe("");
    expect(formatThreadTime("nonsense", now)).toBe("");
  });

  it("names periods and counts the days left", () => {
    expect(formatPeriod(3, "MONTH")).toBe("3 oy");
    expect(getDaysLeft(at(2026, 11, 24, 15, 0), now)).toBe(2);
    expect(getDaysLeft(at(2026, 11, 1, 0, 0), now)).toBe(0);
  });

  it("separates the running subscription from the history", () => {
    const sub = (id: number, startAt: string, isActiveNow = false) =>
      ({ id, startAt, isActiveNow }) as AdminSubscription;
    const { current, history } = splitSubscriptions([
      sub(1, "2025-01-01"),
      sub(2, "2026-12-01", true),
      sub(3, "2026-05-01"),
    ]);
    expect(current?.id).toBe(2);
    expect(history.map(({ id }) => id)).toEqual([3, 1]);
    expect(splitSubscriptions([sub(1, "2025-01-01")]).current).toBeNull();
  });
});
