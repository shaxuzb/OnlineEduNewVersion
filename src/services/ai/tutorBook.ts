import * as FileSystem from "expo-file-system";
import { discardFile, getProtectedPdf } from "../media/protectedPdfFile";
import { API_URL, errorCode, TutorError } from "./geminiRequest";
import { geminiApiKey } from "./tutorConfig";

export type BookErrorCode = "noBook" | "bigBook" | "network";

export class BookError extends Error {
  constructor(readonly code: BookErrorCode) {
    super(code);
    this.name = "BookError";
  }
}

/** The test's book on the side of the tutor. */
export type TutorBook = { name: string; uri: string };

const MAX_BYTES = 20 * 1024 * 1024;
const TIMEOUT_MS = 90_000;

const upload = async (fileUri: string): Promise<TutorBook> => {
  const task = FileSystem.createUploadTask(
    `${API_URL}/upload/v1beta/files`,
    fileUri,
    {
      httpMethod: "POST",
      uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
      sessionType: FileSystem.FileSystemSessionType.FOREGROUND,
      headers: {
        "x-goog-api-key": geminiApiKey,
        "Content-Type": "application/pdf",
        "X-Goog-Upload-Protocol": "raw",
      },
    },
  );
  const timer = setTimeout(() => void task.cancelAsync(), TIMEOUT_MS);
  try {
    const result = await task.uploadAsync();
    if (!result) throw new BookError("network");
    if (result.status !== 200) throw new TutorError(errorCode(result.status));
    return (JSON.parse(result.body) as { file: TutorBook }).file;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Gives the tutor the book once; its lessons then only refer to it. Sent along
 * with every question it took 10 to 20 seconds on a slow connection.
 */
export const uploadBook = async (path: string): Promise<TutorBook> => {
  let fileUri: string | null = null;
  try {
    fileUri = await getProtectedPdf(path);
    const info = await FileSystem.getInfoAsync(fileUri);
    if (info.exists && info.size > MAX_BYTES) throw new BookError("bigBook");
    return await upload(fileUri);
  } catch (error) {
    if (error instanceof BookError || error instanceof TutorError) throw error;
    const isMissing = error instanceof Error && /\b404\b/.test(error.message);
    throw new BookError(isMissing ? "noBook" : "network");
  } finally {
    discardFile(fileUri);
  }
};

/** Paid content does not stay with the tutor; at worst it expires in 2 days. */
export const forgetBook = ({ name }: TutorBook): void => {
  void fetch(`${API_URL}/v1beta/${name}`, {
    method: "DELETE",
    headers: { "x-goog-api-key": geminiApiKey },
  }).catch(() => undefined);
};
