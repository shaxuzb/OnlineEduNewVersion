/// <reference types="jest" />

import { AxiosError, AxiosHeaders } from "axios";
import { getApiMessage, getApiStatus } from "./apiError";

describe("getApiStatus", () => {
  it("reads response status from an Axios-shaped error", () => {
    expect(getApiStatus({ response: { status: 400 } })).toBe(400);
  });

  it("returns undefined for unrelated errors", () => {
    expect(getApiStatus(new Error("boom"))).toBeUndefined();
  });
});

const axiosError = (status: number, data: unknown) =>
  new AxiosError("failed", "ERR", undefined, undefined, {
    status,
    data,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe("getApiMessage", () => {
  it("prefers the server message", () => {
    expect(getApiMessage(axiosError(400, { message: "Kod eskirgan" }))).toBe(
      "Kod eskirgan",
    );
  });

  it("reads the first validation error", () => {
    expect(
      getApiMessage(
        axiosError(400, { title: "Bad", errors: { UserName: ["Band"] } }),
      ),
    ).toBe("Band");
  });

  it("prefers the explanation over the title, except after a crash", () => {
    const body = { title: "Data not found", detail: "PDF topilmadi" };
    expect(getApiMessage(axiosError(404, body))).toBe("PDF topilmadi");
    expect(getApiMessage(axiosError(500, body))).toBe("Data not found");
  });

  it("returns undefined without a body", () => {
    expect(getApiMessage(axiosError(400, ""))).toBeUndefined();
    expect(getApiMessage(new Error("x"))).toBeUndefined();
  });
});
