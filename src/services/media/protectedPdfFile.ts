import * as FileSystem from "expo-file-system";
import {
  getStoredAccessToken,
  refreshAccessToken,
} from "@/src/services/api/AxiosService";
import { buildProtectedMediaSource } from "./mediaAuthService";

const isAuthStatus = (status: number) => status === 401 || status === 403;

const isSuccessStatus = (status: number) => status >= 200 && status < 300;

let downloadSequence = 0;

const createCacheFileUri = () => {
  if (!FileSystem.cacheDirectory) {
    throw new Error("Cache directory is unavailable");
  }

  downloadSequence += 1;
  return `${FileSystem.cacheDirectory}protected-pdf-${Date.now()}-${downloadSequence}.pdf`;
};

export const discardFile = (uri: string | null) => {
  if (!uri) return;
  void FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => undefined);
};

const downloadWithToken = async (path: string, token: string) => {
  const { uri, headers } = buildProtectedMediaSource(path, token);
  const fileUri = createCacheFileUri();

  try {
    const result = await FileSystem.downloadAsync(uri, fileUri, {
      headers,
      // The iOS default is a background session, which the system schedules
      // whenever it likes: a notes PDF could take many seconds to start.
      sessionType: FileSystem.FileSystemSessionType.FOREGROUND,
    });
    return { status: result.status, fileUri };
  } catch (error) {
    discardFile(fileUri);
    throw error;
  }
};

/** Downloads a protected document; an expired token is refreshed once. */
export const downloadProtectedPdf = async (path: string): Promise<string> => {
  const storedToken = await getStoredAccessToken();
  if (!storedToken) throw new Error("Missing media access token");

  let download = await downloadWithToken(path, storedToken);

  if (isAuthStatus(download.status)) {
    discardFile(download.fileUri);
    download = await downloadWithToken(path, await refreshAccessToken());
  }

  if (!isSuccessStatus(download.status)) {
    discardFile(download.fileUri);
    throw new Error(`HTTP ${download.status}`);
  }

  return download.fileUri;
};

/** A file nobody came for is removed: it is paid content. */
export const PRELOAD_LIFETIME_MS = 60_000;

type Preload = {
  path: string;
  file: Promise<string | null>;
  timer: ReturnType<typeof setTimeout>;
};

let preload: Preload | null = null;

const dropPreload = () => {
  if (!preload) return;
  clearTimeout(preload.timer);
  void preload.file.then(discardFile);
  preload = null;
};

/**
 * Starts a download the user is about to need, so the viewer opens on a file
 * that is already here or on its way. Only the last one is kept. Resolves when
 * the download is over, whether it succeeded or not.
 */
export const preloadProtectedPdf = async (path: string): Promise<void> => {
  if (preload?.path !== path) {
    dropPreload();
    preload = {
      path,
      file: downloadProtectedPdf(path).catch(() => null),
      timer: setTimeout(dropPreload, PRELOAD_LIFETIME_MS),
    };
  }
  await preload.file;
};

/** The preloaded file, now owned by the caller, or a fresh download. */
export const getProtectedPdf = async (path: string): Promise<string> => {
  if (preload?.path === path) {
    const { file, timer } = preload;
    clearTimeout(timer);
    preload = null;
    const fileUri = await file;
    if (fileUri) return fileUri;
  }
  return downloadProtectedPdf(path);
};
