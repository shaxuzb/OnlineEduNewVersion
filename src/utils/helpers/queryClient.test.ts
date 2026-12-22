/// <reference types="jest" />

import { shouldRetryQuery } from "./queryClient";

describe("shouldRetryQuery", () => {
  it("retries a network failure or a 5xx once", () => {
    expect(shouldRetryQuery(0, new Error("Network Error"))).toBe(true);
    expect(shouldRetryQuery(0, { response: { status: 503 } })).toBe(true);
    expect(shouldRetryQuery(1, { response: { status: 503 } })).toBe(false);
  });

  it("never retries a 4xx answer", () => {
    expect(shouldRetryQuery(0, { response: { status: 400 } })).toBe(false);
    expect(shouldRetryQuery(0, { response: { status: 404 } })).toBe(false);
  });
});
