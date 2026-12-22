import { createSubmitLock } from "./useSubmitLock";

describe("createSubmitLock", () => {
  it("ignores a second run while the first is in flight", async () => {
    const busy: boolean[] = [];
    const run = createSubmitLock((value) => busy.push(value));
    let finish: () => void = () => {};
    const action = jest.fn(
      () => new Promise<string>((resolve) => (finish = () => resolve("ok"))),
    );

    const first = run(action);
    await expect(run(action)).resolves.toBeUndefined();
    expect(action).toHaveBeenCalledTimes(1);

    finish();
    await expect(first).resolves.toBe("ok");
    expect(busy).toEqual([true, false]);
  });

  it("unlocks after a failure without retrying it", async () => {
    const run = createSubmitLock();
    const failing = jest.fn(() => Promise.reject(new Error("400")));
    await expect(run(failing)).rejects.toThrow("400");
    expect(failing).toHaveBeenCalledTimes(1);

    const next = jest.fn(() => Promise.resolve(1));
    await expect(run(next)).resolves.toBe(1);
  });
});
