import * as FileSystem from "expo-file-system";
import {
  getProtectedPdf,
  PRELOAD_LIFETIME_MS,
  preloadProtectedPdf,
} from "./protectedPdfFile";

jest.mock("expo-file-system", () => ({
  cacheDirectory: "file:///cache/",
  FileSystemSessionType: { FOREGROUND: 1 },
  downloadAsync: jest.fn(),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@/src/services/api/AxiosService", () => ({
  getStoredAccessToken: jest.fn().mockResolvedValue("token"),
  refreshAccessToken: jest.fn().mockResolvedValue("fresh"),
}));
jest.mock("./mediaAuthService", () => ({
  buildProtectedMediaSource: (path: string) => ({ uri: path, headers: {} }),
}));

const download = FileSystem.downloadAsync as jest.Mock;
const remove = FileSystem.deleteAsync as jest.Mock;

describe("protected pdf preload", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    download.mockResolvedValue({ status: 200 });
  });
  afterEach(async () => {
    await jest.advanceTimersByTimeAsync(PRELOAD_LIFETIME_MS);
    jest.useRealTimers();
  });

  it("hands the preloaded file over once", async () => {
    preloadProtectedPdf("a");
    preloadProtectedPdf("a");
    const first = await getProtectedPdf("a");
    expect(download).toHaveBeenCalledTimes(1);
    expect(await getProtectedPdf("a")).not.toBe(first);
    expect(download).toHaveBeenCalledTimes(2);
  });

  it("downloads again when the preload failed", async () => {
    download.mockRejectedValueOnce(new Error("offline"));
    preloadProtectedPdf("a");
    await expect(getProtectedPdf("a")).resolves.toContain("protected-pdf-");
    expect(download).toHaveBeenCalledTimes(2);
  });

  it("removes a file nobody opened", async () => {
    preloadProtectedPdf("a");
    await jest.advanceTimersByTimeAsync(PRELOAD_LIFETIME_MS);
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it("removes the previous file when another test is chosen", async () => {
    preloadProtectedPdf("a");
    preloadProtectedPdf("b");
    await getProtectedPdf("b");
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
