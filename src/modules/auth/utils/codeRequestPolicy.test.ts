import { isCodeAlreadySent } from "./codeRequestPolicy";

const refused = (status: number) => ({ response: { status } });

describe("a refused SMS request", () => {
  it("goes on only for a number that already got its code", () => {
    expect(isCodeAlreadySent(refused(400), "+1", "+1")).toBe(true);
    expect(isCodeAlreadySent(refused(429), "+1", "+1")).toBe(true);
    expect(isCodeAlreadySent(refused(400), "+1", "")).toBe(false);
    expect(isCodeAlreadySent(refused(400), "+1", "+2")).toBe(false);
  });

  it("never goes on for a registered number or a server failure", () => {
    expect(isCodeAlreadySent(refused(409), "+1", "+1")).toBe(false);
    expect(isCodeAlreadySent(refused(500), "+1", "+1")).toBe(false);
    expect(isCodeAlreadySent(new Error("offline"), "+1", "+1")).toBe(false);
  });
});
