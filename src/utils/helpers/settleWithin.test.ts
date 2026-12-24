import { settleWithin } from "./settleWithin";

describe("settleWithin", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("ends with the promise, also when it fails", async () => {
    await expect(settleWithin(Promise.resolve(1), 1000)).resolves.toBe(
      undefined,
    );
    await expect(
      settleWithin(Promise.reject(new Error("x")), 1000),
    ).resolves.toBe(undefined);
    expect(jest.getTimerCount()).toBe(0);
  });

  it("does not wait longer than asked", async () => {
    const waiting = settleWithin(new Promise(() => undefined), 1000);
    jest.advanceTimersByTime(1000);
    await expect(waiting).resolves.toBe(undefined);
  });
});
