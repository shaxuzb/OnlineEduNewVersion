import { useCallback, useEffect, useRef, useState } from "react";

const SKIP_SECONDS = 10;
/** Taps within this time add up to one seek. */
const COMMIT_DELAY_MS = 380;

export type SkipSide = "left" | "right";
export type SkipHint = { side: SkipSide; seconds: number; key: number };

/** Ten-second skips. Several quick taps become a single, longer seek. */
export const useSkipSeek = (onSkip: (seconds: number) => void) => {
  const [hint, setHint] = useState<SkipHint | null>(null);
  const totalRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const skip = useCallback(
    (side: SkipSide) => {
      const direction = side === "left" ? -1 : 1;
      // Changing direction starts over.
      if (Math.sign(totalRef.current) === -direction) totalRef.current = 0;
      totalRef.current += direction * SKIP_SECONDS;
      const seconds = Math.abs(totalRef.current);
      setHint((previous) => ({ side, seconds, key: (previous?.key ?? 0) + 1 }));

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const total = totalRef.current;
        totalRef.current = 0;
        onSkip(total);
      }, COMMIT_DELAY_MS);
    },
    [onSkip],
  );

  return { hint, skip };
};
