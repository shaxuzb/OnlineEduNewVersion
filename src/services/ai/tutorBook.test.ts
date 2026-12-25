import { beforeEach, describe, expect, it, jest } from "@jest/globals";

const mockUpload = jest.fn<() => Promise<unknown>>();
const mockTask = jest.fn((..._args: unknown[]) => ({
  uploadAsync: mockUpload,
  cancelAsync: jest.fn(),
}));
const mockGetPdf = jest.fn<(path: string) => Promise<string>>();
const mockDiscard = jest.fn();
let mockSize = 1000;
jest.mock("expo-file-system", () => ({
  createUploadTask: (...args: unknown[]) => mockTask(...args),
  getInfoAsync: async () => ({ exists: true, size: mockSize }),
  FileSystemUploadType: { BINARY_CONTENT: 0 },
  FileSystemSessionType: { FOREGROUND: 1 },
}));
jest.mock("../media/protectedPdfFile", () => ({
  getProtectedPdf: (path: string) => mockGetPdf(path),
  discardFile: (uri: string | null) => mockDiscard(uri),
}));
jest.mock("./tutorConfig", () => ({ geminiApiKey: "test" }));

import { uploadBook } from "./tutorBook";

const file = { name: "files/1", uri: "https://files/1" };

describe("uploadBook", () => {
  beforeEach(() => {
    mockSize = 1000;
    mockDiscard.mockReset();
    mockTask.mockClear();
    mockGetPdf.mockReset().mockResolvedValue("cache/book.pdf");
    mockUpload
      .mockReset()
      .mockResolvedValue({ status: 200, body: JSON.stringify({ file }) });
  });

  it("gives the book and leaves no file on the phone", async () => {
    await expect(uploadBook("book/pdf")).resolves.toEqual(file);
    expect(mockTask.mock.calls[0][1]).toBe("cache/book.pdf");
    expect(mockDiscard).toHaveBeenCalledWith("cache/book.pdf");
  });

  it.each([
    [429, "limit"],
    [403, "key"],
    [503, "busy"],
  ])("reports status %s as %s", async (status, code) => {
    mockUpload.mockResolvedValue({ status, body: "" });
    await expect(uploadBook("book/pdf")).rejects.toMatchObject({ code });
    expect(mockDiscard).toHaveBeenCalledWith("cache/book.pdf");
  });

  it("tells a missing book from a lost connection", async () => {
    mockGetPdf.mockRejectedValueOnce(new Error("HTTP 404"));
    await expect(uploadBook("book/pdf")).rejects.toMatchObject({
      code: "noBook",
    });
    mockUpload.mockRejectedValue(new Error("timeout"));
    await expect(uploadBook("book/pdf")).rejects.toMatchObject({
      code: "network",
    });
  });

  it("does not send a book that is too big", async () => {
    mockSize = 30 * 1024 * 1024;
    await expect(uploadBook("book/pdf")).rejects.toMatchObject({
      code: "bigBook",
    });
    expect(mockTask).not.toHaveBeenCalled();
  });
});
