import { useCallback, useRef, useState } from "react";

/** One run at a time: a call while another is in flight resolves to undefined. */
export const createSubmitLock = (onBusyChange?: (busy: boolean) => void) => {
  let locked = false;
  return async <T>(action: () => Promise<T>): Promise<T | undefined> => {
    if (locked) return undefined;
    locked = true;
    onBusyChange?.(true);
    try {
      return await action();
    } finally {
      locked = false;
      onBusyChange?.(false);
    }
  };
};

/**
 * Runs one async action at a time. A second tap while the first request is in
 * flight is ignored, even before React re-renders the disabled button.
 */
export const useSubmitLock = () => {
  const [busy, setBusy] = useState(false);
  const lockRef = useRef<ReturnType<typeof createSubmitLock> | null>(null);
  if (!lockRef.current) lockRef.current = createSubmitLock(setBusy);

  const run = useCallback(
    <T>(action: () => Promise<T>) => lockRef.current!(action),
    [],
  );

  return { run, busy };
};
