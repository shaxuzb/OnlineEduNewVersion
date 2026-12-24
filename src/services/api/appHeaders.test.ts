/// <reference types="jest" />

const load = (
  nativeBuildVersion: string | null,
  getUniqueId: () => Promise<string>,
) => {
  jest.resetModules();
  jest.doMock("react-native", () => ({ Platform: { OS: "android" } }));
  jest.doMock("expo-application", () => ({
    nativeApplicationVersion: "1.1.0",
    nativeBuildVersion,
  }));
  jest.doMock("react-native-device-info", () => ({
    __esModule: true,
    default: { getUniqueId },
  }));
  return require("./appHeaders") as typeof import("./appHeaders");
};

describe("getAppHeaders", () => {
  it("describes the build and reads the device id once", async () => {
    const getUniqueId = jest.fn().mockResolvedValue("device-1");
    const { getAppHeaders } = load("37", getUniqueId);

    await getAppHeaders();
    await expect(getAppHeaders()).resolves.toEqual({
      "X-App-Version": "1.1.0",
      "X-Platform": "android",
      "X-App-Build": "37",
      "X-Device-Id": "device-1",
    });
    expect(getUniqueId).toHaveBeenCalledTimes(1);
  });

  it("leaves out what is unknown instead of failing the request", async () => {
    const { getAppHeaders } = load(null, () => Promise.reject(new Error("no")));

    await expect(getAppHeaders()).resolves.toEqual({
      "X-App-Version": "1.1.0",
      "X-Platform": "android",
    });
  });
});
