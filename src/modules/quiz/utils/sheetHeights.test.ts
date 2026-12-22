/// <reference types="jest" />

import { getSheetHeights, getSheetRest } from "./sheetHeights";

describe("answer sheet heights", () => {
  it.each([568, 640, 740, 852, 932, 1180])(
    "keeps the book visible on a %i pt screen",
    (height) => {
      const { compact, tall } = getSheetHeights(height);
      expect(compact).toBeLessThanOrEqual(height * 0.5);
      expect(tall).toBeLessThanOrEqual(height * 0.75);
      expect(tall).toBeGreaterThan(compact);
    },
  );

  it("settles at the nearest rest", () => {
    expect(getSheetRest(20, 0, 380, 600)).toBe("tall");
    expect(getSheetRest(230, 0, 380, 600)).toBe("compact");
    expect(getSheetRest(520, 0, 380, 600)).toBe("closed");
  });

  it("follows a flick", () => {
    expect(getSheetRest(220, -1200, 380, 600)).toBe("tall");
    expect(getSheetRest(220, 1500, 380, 600)).toBe("closed");
  });
});
