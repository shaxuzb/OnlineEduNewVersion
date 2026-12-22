import { useEffect, useState } from "react";

/** The value once it has stopped changing for `delay` ms. */
export const useDebouncedValue = <T>(value: T, delay = 350): T => {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [delay, value]);

  return settled;
};
