import { describe, expect, it, jest } from "@jest/globals";

const load = (os: "android" | "ios", totalMemory: number, lowRam = false) => {
  jest.resetModules();
  jest.doMock("react-native", () => ({ Platform: { OS: os } }));
  jest.doMock("react-native-device-info", () => ({
    __esModule: true,
    default: {
      isLowRamDevice: () => lowRam,
      getTotalMemorySync: () => totalMemory,
    },
  }));
  return require("./devicePerformance") as typeof import("./devicePerformance");
};

const GB = 1024 ** 3;

describe("devicePerformance", () => {
  it("treats a 4 GB Android phone as low-end", () => {
    expect(load("android", 3.7 * GB).isLowEndDevice).toBe(true);
  });

  it("treats a phone the system marks as low-RAM as low-end", () => {
    expect(load("android", 8 * GB, true).isLowEndDevice).toBe(true);
  });

  it("keeps full effects on an 8 GB Android phone and on iOS", () => {
    expect(load("android", 8 * GB).isLowEndDevice).toBe(false);
    expect(load("ios", 2 * GB).isLowEndDevice).toBe(false);
  });

  it("halves offset and blur of outer shadows on low-end phones", () => {
    const { liteShadow } = load("android", 3 * GB);
    expect(liteShadow("0px 12px 24px 0px rgba(6, 18, 80, 0.4)")).toBe(
      "0px 6px 12px 0px rgba(6, 18, 80, 0.4)",
    );
  });

  it("leaves inset shadows untouched when combined with an outer one", () => {
    const { liteShadow } = load("android", 3 * GB);
    expect(
      liteShadow(
        "0px 6px 12px 0px #123456, inset 0px 1.5px 1px 0px rgba(255, 255, 255, 0.5)",
      ),
    ).toBe(
      "0px 3px 6px 0px #123456, inset 0px 1.5px 1px 0px rgba(255, 255, 255, 0.5)",
    );
  });

  it("returns shadows unchanged on capable devices", () => {
    const { liteShadow } = load("android", 8 * GB);
    const value = "0px 12px 24px 0px rgba(6, 18, 80, 0.4)";
    expect(liteShadow(value)).toBe(value);
    expect(liteShadow(undefined)).toBeUndefined();
  });
});
