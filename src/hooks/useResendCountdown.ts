import { useCallback, useEffect, useState } from "react";

/** Wait before an SMS code can be sent again. `restart` begins a new wait. */
export const useResendCountdown = (seconds: number) => {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const canResend = secondsLeft === 0;

  useEffect(() => {
    if (canResend) return;
    const timer = setInterval(
      () => setSecondsLeft((prev) => Math.max(prev - 1, 0)),
      1000,
    );
    return () => clearInterval(timer);
  }, [canResend]);

  const restart = useCallback(() => setSecondsLeft(seconds), [seconds]);

  const label = [Math.floor(secondsLeft / 60), secondsLeft % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");

  return { canResend, label, restart };
};
