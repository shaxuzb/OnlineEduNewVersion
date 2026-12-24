/// <reference types="jest" />

import {
  resolveStoreUrl,
  shouldPresentUpdate,
  SNOOZE_MS,
} from "./versionPolicy";

describe("version update policy", () => {
  const now = 1_800_000_000_000;
  const update = { available: true, required: false, latestVersion: "1.2.0" };
  const snooze = { version: "1.2.0", at: now - 1000 };

  it("presents a required update even when it was postponed", () => {
    expect(
      shouldPresentUpdate({ ...update, required: true }, snooze, now),
    ).toBe(true);
  });

  it("hides a postponed update for a day", () => {
    expect(shouldPresentUpdate(update, null, now)).toBe(true);
    expect(shouldPresentUpdate(update, snooze, now)).toBe(false);
    expect(shouldPresentUpdate(update, snooze, now + SNOOZE_MS)).toBe(true);
  });

  it("presents a version newer than the postponed one", () => {
    expect(
      shouldPresentUpdate({ ...update, latestVersion: "1.2.1" }, snooze, now),
    ).toBe(true);
  });

  it("stays quiet when the app is up to date", () => {
    expect(
      shouldPresentUpdate({ ...update, available: false }, null, now),
    ).toBe(false);
  });

  it("opens only the platform's own store", () => {
    const play = "https://play.google.com/store/apps/details?id=uz.example.app";
    expect(resolveStoreUrl("android", play)).toBe(play);
    expect(resolveStoreUrl("ios", play)).toContain("https://apps.apple.com/");
    for (const bad of ["", "javascript:alert(1)", "https://evil.example/app"]) {
      expect(resolveStoreUrl("android", bad)).toBe(
        "https://play.google.com/store/apps/details?id=com.anonymous.onlineedu",
      );
    }
  });
});
