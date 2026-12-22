import { useEffect, useRef, useState } from "react";

interface TestCountdownOptions {
  durationSeconds: number;
  isRunning: boolean;
  onTimeout: () => void;
}

/**
 * Seconds left in a timed test. One steady interval runs for the whole
 * attempt: the changing options are read through refs, so an answer or an
 * opened list never restarts the current second.
 */
export const useTestCountdown = ({
  durationSeconds,
  isRunning,
  onTimeout,
}: TestCountdownOptions) => {
  const [displaySeconds, setDisplaySeconds] = useState(durationSeconds);
  const secondsRef = useRef(durationSeconds);
  const hasTimedOutRef = useRef(false);
  const onTimeoutRef = useRef(onTimeout);

  useEffect(() => {
    onTimeoutRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      const next = Math.max(secondsRef.current - 1, 0);
      secondsRef.current = next;

      setDisplaySeconds(next);
      if (next === 0 && !hasTimedOutRef.current) {
        hasTimedOutRef.current = true;
        onTimeoutRef.current();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning]);

  return displaySeconds;
};
