import * as FileSystem from "expo-file-system";
import { discardFile, getProtectedPdf } from "./protectedPdfFile";

export type BookErrorCode = "noBook" | "bigBook" | "network";

export class BookError extends Error {
  constructor(readonly code: BookErrorCode) {
    super(code);
    this.name = "BookError";
  }
}

/** A request with a file inside may weigh 20 MB; base64 adds a third. */
const MAX_BYTES = 10 * 1024 * 1024;

/** A protected book as base64. Its file does not stay on the phone. */
export const readProtectedPdf = async (path: string): Promise<string> => {
  let uri: string | null = null;
  try {
    uri = await getProtectedPdf(path);
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists && info.size > MAX_BYTES) throw new BookError("bigBook");
    return await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } catch (error) {
    if (error instanceof BookError) throw error;
    const isMissing = error instanceof Error && /\b404\b/.test(error.message);
    throw new BookError(isMissing ? "noBook" : "network");
  } finally {
    discardFile(uri);
  }
};
