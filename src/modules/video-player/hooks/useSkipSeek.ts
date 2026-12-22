import { useCallback, useEffect, useRef, useState } from "react";

const SKIP_SECONDS = 10;
/** Taps within this time add up to one seek. */
const COMMIT_DELAY_MS = 380;
/** For this long after a skip, one more tap skips again. */
const STREAK_MS = 800;

export type SkipSide = "left" | "right";
export type SkipHint = { side: SkipSide; seconds: number; key: number };

/** Ten-second skips. Several quick taps become a single, longer seek. */
export const useSkipSeek = (onSkip: (seconds: number) => void) => {
  const [hint, setHint] = useState<SkipHint | null>(null);
  /** Seconds not sent to the player yet. */
  const pendingRef = useRef(0);
  const streakRef = useRef({ total: 0, at: 0 });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const isStreakActive = useCallback(
    () => Date.now() - streakRef.current.at < STREAK_MS,
    [],
  );

  const skip = useCallback(
    (side: SkipSide) => {
      const step = side === "left" ? -SKIP_SECONDS : SKIP_SECONDS;
      const previous = isStreakActive() ? streakRef.current.total : 0;
      // Changing direction starts the count over.
      const total =
        Math.sign(previous) === -Math.sign(step) ? step : previous + step;
      streakRef.current = { total, at: Date.now() };
      pendingRef.current += step;
      setHint((last) => ({
        side,
        seconds: Math.abs(total),
        key: (last?.key ?? 0) + 1,
      }));

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const seconds = pendingRef.current;
        pendingRef.current = 0;
        if (seconds !== 0) onSkip(seconds);
      }, COMMIT_DELAY_MS);
    },
    [isStreakActive, onSkip],
  );

  return { hint, skip, isStreakActive };
};
