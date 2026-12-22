import { applyOtpInput } from "./useOtpInput";

const EMPTY = ["", "", "", "", "", ""];

describe("applyOtpInput", () => {
  it("replaces one digit and ignores other characters", () => {
    expect(applyOtpInput(EMPTY, "7", 0).join("|")).toBe("7|||||");
    expect(applyOtpInput(["7", "3", "", "", "", ""], "", 1)[1]).toBe("");
    expect(applyOtpInput(EMPTY, "a", 0)).toEqual(EMPTY);
  });

  it("spreads a whole code over the boxes", () => {
    expect(applyOtpInput(EMPTY, "482 913", 0).join("")).toBe("482913");
    expect(applyOtpInput(EMPTY, "4829", 4).join("")).toBe("48");
  });
});
