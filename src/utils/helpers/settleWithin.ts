/** Waits for the promise, whatever its outcome, but no longer than `ms`. */
export const settleWithin = (
  promise: Promise<unknown>,
  ms: number,
): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    const finish = () => {
      clearTimeout(timer);
      resolve();
    };
    promise.then(finish, finish);
  });
