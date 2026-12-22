/// <reference types="jest" />

import { getSnapOffset } from "./heroContext";

describe("settling a half-collapsed hero", () => {
  it("goes to the nearer end", () => {
    expect(getSnapOffset(40, 100)).toBe(0);
    expect(getSnapOffset(60, 100)).toBe(100);
  });

  it("leaves an open hero and scrolled content alone", () => {
    expect(getSnapOffset(-20, 100)).toBeNull();
    expect(getSnapOffset(0, 100)).toBeNull();
    expect(getSnapOffset(99.6, 100)).toBeNull();
    expect(getSnapOffset(100, 100)).toBeNull();
    expect(getSnapOffset(900, 100)).toBeNull();
  });
});
