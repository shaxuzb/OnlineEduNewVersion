/// <reference types="jest" />

import { AxiosError, AxiosResponse } from "axios";
import { $axiosBase } from "@/src/services/api/AxiosService";
import { checkForUpdate } from "./versionService";

jest.mock("@/src/services/api/AxiosService", () => ({
  $axiosBase: { get: jest.fn() },
}));
jest.mock("@/src/services/api/appHeaders", () => ({ APP_VERSION: "1.0.35" }));

const get = $axiosBase.get as jest.Mock;
const payload = {
  platform: "ios",
  currentVersion: "1.0.35",
  latestVersion: "1.1.0",
  minimumVersion: "1.0.0",
  updateAvailable: true,
  updateRequired: false,
  forceUpdate: false,
  title: "Yangi versiya",
  message: "Yangilab oling",
  storeUrl: "https://apps.apple.com/us/app/x/id1",
};

describe("checkForUpdate", () => {
  it("asks about the installed version", async () => {
    get.mockResolvedValue({ data: payload });

    await expect(checkForUpdate()).resolves.toEqual({
      currentVersion: "1.0.35",
      latestVersion: "1.1.0",
      available: true,
      required: false,
      title: "Yangi versiya",
      message: "Yangilab oling",
      storeUrl: "https://apps.apple.com/us/app/x/id1",
    });
    expect(get).toHaveBeenCalledWith("/app-versions/check", {
      params: { platform: "ios", currentVersion: "1.0.35" },
    });
  });

  it("requires an update below the minimum or when it is forced", async () => {
    get.mockResolvedValue({ data: { ...payload, updateRequired: true } });
    await expect(checkForUpdate()).resolves.toMatchObject({ required: true });

    get.mockResolvedValue({ data: { ...payload, forceUpdate: true } });
    await expect(checkForUpdate()).resolves.toMatchObject({ required: true });
  });

  it("does not force the build that is already the latest", async () => {
    get.mockResolvedValue({
      data: { ...payload, updateAvailable: false, forceUpdate: true },
    });
    await expect(checkForUpdate()).resolves.toMatchObject({
      available: false,
      required: false,
    });
  });

  it("returns null when no version is set, and throws on other failures", async () => {
    const response = { status: 404 } as AxiosResponse;
    get.mockRejectedValue(
      new AxiosError("x", "", undefined, undefined, response),
    );
    await expect(checkForUpdate()).resolves.toBeNull();

    get.mockRejectedValue(new Error("offline"));
    await expect(checkForUpdate()).rejects.toThrow("offline");

    get.mockResolvedValue({ data: "<html>" });
    await expect(checkForUpdate()).rejects.toThrow("Invalid version payload");
  });
});
