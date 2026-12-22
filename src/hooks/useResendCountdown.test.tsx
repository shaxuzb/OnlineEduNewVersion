import React from "react";
import renderer, { act } from "react-test-renderer";
import { useResendCountdown } from "./useResendCountdown";

type Countdown = ReturnType<typeof useResendCountdown>;

const renderCountdown = (seconds: number) => {
  const current = {} as { value: Countdown };
  const Probe = () => {
    current.value = useResendCountdown(seconds);
    return null;
  };
  let tree: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<Probe />);
  });
  return { current, unmount: () => act(() => tree.unmount()) };
};

const wait = (ms: number) => act(() => jest.advanceTimersByTime(ms));

describe("useResendCountdown", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("counts down again after every resend", () => {
    const { current, unmount } = renderCountdown(65);
    expect(current.value).toMatchObject({ label: "01:05", canResend: false });

    for (let resend = 0; resend < 2; resend += 1) {
      for (let second = 0; second < 65; second += 1) wait(1000);
      expect(current.value).toMatchObject({ label: "00:00", canResend: true });

      act(() => current.value.restart());
      wait(1000);
      expect(current.value).toMatchObject({ label: "01:04", canResend: false });
      wait(1000);
      expect(current.value.label).toBe("01:03");
      act(() => current.value.restart());
    }
    unmount();
  });
});
