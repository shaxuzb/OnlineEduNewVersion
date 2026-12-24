/// <reference types="jest" />

import {
  createPlaybackClock,
  formatTime,
  isStaleProgress,
  SEEK_TIMEOUT_MS,
  widestTime,
} from "./playbackClock";

describe("playback clock", () => {
  it("tells listeners about changes until they leave", () => {
    const clock = createPlaybackClock();
    const listener = jest.fn();
    const leave = clock.subscribe(listener);
    clock.set({ current: 4 });
    leave();
    clock.set({ current: 5 });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(clock.get()).toEqual({ current: 5, duration: 0, buffered: 0 });
  });

  it("skips old positions right after a seek", () => {
    const pending = { target: 120, at: 1000 };
    expect(isStaleProgress(pending, 10, 1500)).toBe(true);
    expect(isStaleProgress(pending, 120.4, 1500)).toBe(false);
    expect(isStaleProgress(null, 10, 1500)).toBe(false);
  });

  it("never freezes when the seek event is lost", () => {
    const pending = { target: 120, at: 1000 };
    expect(isStaleProgress(pending, 10, 1000 + SEEK_TIMEOUT_MS)).toBe(false);
  });

  it("keeps room for the longest time", () => {
    expect(widestTime(754)).toBe("00:00");
    expect(widestTime(3725)).toBe("0:00:00");
  });

  it("formats times", () => {
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(3725)).toBe("1:02:05");
    expect(formatTime(NaN)).toBe("0:00");
  });
});
