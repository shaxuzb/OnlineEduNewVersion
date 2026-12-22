/**
 * Catches JS errors that happen outside React rendering (timers, native
 * callbacks, event handlers). In a release build React Native's default
 * handler turns a fatal JS error into a native crash, so the app closes
 * instantly. Here the fatal error is passed to the root ErrorBoundary instead,
 * which shows a recovery screen.
 */

type Listener = (error: Error) => void;

type ErrorUtilsShape = {
  getGlobalHandler: () => (error: unknown, isFatal?: boolean) => void;
  setGlobalHandler: (
    handler: (error: unknown, isFatal?: boolean) => void,
  ) => void;
};

const listeners = new Set<Listener>();
let installed = false;

const toError = (value: unknown): Error =>
  value instanceof Error ? value : new Error(String(value));

export const subscribeToFatalErrors = (listener: Listener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const installGlobalErrorHandler = (): void => {
  if (installed) return;
  const errorUtils = (globalThis as { ErrorUtils?: ErrorUtilsShape })
    .ErrorUtils;
  if (!errorUtils) return;
  installed = true;

  const defaultHandler = errorUtils.getGlobalHandler();

  errorUtils.setGlobalHandler((rawError, isFatal) => {
    const error = toError(rawError);
    console.error(isFatal ? "[fatal]" : "[error]", error);

    // In development keep React Native's red box.
    if (__DEV__ || !isFatal || listeners.size === 0) {
      defaultHandler(rawError, isFatal);
      return;
    }

    listeners.forEach((listener) => listener(error));
  });
};
