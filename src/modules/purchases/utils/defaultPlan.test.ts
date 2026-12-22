/// <reference types="jest" />

import { getDefaultPlanIndex } from "./defaultPlan";

describe("getDefaultPlanIndex", () => {
  it("finds Premium wherever the server puts it", () => {
    const plans = [
      { code: "Premium" },
      { code: "TESTPREMIUM" },
      { code: "STANDART" },
    ];
    expect(getDefaultPlanIndex(plans)).toBe(0);
    expect(getDefaultPlanIndex([...plans].reverse())).toBe(2);
  });

  it("falls back to the last tier, or to 0 for an empty list", () => {
    expect(getDefaultPlanIndex([{ code: "A" }, { code: "B" }])).toBe(1);
    expect(getDefaultPlanIndex([])).toBe(0);
  });
});
