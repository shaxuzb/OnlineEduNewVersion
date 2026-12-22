import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getStoredAccessToken,
  refreshAccessToken,
} from "@/src/services/api/AxiosService";
import {
  buildProtectedMediaSource,
  isMediaAuthError,
} from "@/src/services/media/mediaAuthService";
import { isProtectedVideoReady } from "../utils/videoPlaybackPolicy";

type LoadedSource = {
  uri: string;
  headers: Record<string, string>;
  /** Where playback goes on after a reload. */
  startSeconds: number;
  attempt: number;
};

const AUTO_RETRY_DELAY_MS = 1200;
/** A second failure this soon after a recovery is shown to the user. */
const RECOVERY_WINDOW_MS = 30000;

const BUFFER = {
  minBufferMs: 8000,
  maxBufferMs: 35000,
  bufferForPlaybackMs: 1500,
  bufferForPlaybackAfterRebufferMs: 3000,
};

/**
 * Address and access of the lesson video. It is loaded once: coming back to
 * the app keeps playing from the same buffer. After a lost connection or an
 * expired session it reloads by itself, from the same second.
 */
export const useVideoSource = (
  videoFileId: string,
  getPosition: () => number,
) => {
  const [loaded, setLoaded] = useState<LoadedSource | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const mountedRef = useRef(true);
  const lastRecoveryRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(
    async (forceRefresh: boolean) => {
      try {
        const token = forceRefresh
          ? await refreshAccessToken()
          : await getStoredAccessToken();
        if (!token || !videoFileId) throw new Error("Missing media access");
        if (!mountedRef.current) return;
        setHasFailed(false);
        setLoaded((previous) => ({
          ...buildProtectedMediaSource(`/videos/${videoFileId}`, token),
          startSeconds: getPosition(),
          attempt: (previous?.attempt ?? 0) + 1,
        }));
      } catch (error) {
        console.warn("Video source failed:", error);
        if (mountedRef.current) setHasFailed(true);
      }
    },
    [getPosition, videoFileId],
  );

  useEffect(() => {
    mountedRef.current = true;
    void load(false);
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [load]);

  const handleError = useCallback(
    (error: unknown) => {
      console.warn("Video playback error:", error);
      const now = Date.now();
      if (now - lastRecoveryRef.current < RECOVERY_WINDOW_MS) {
        setHasFailed(true);
        return;
      }
      lastRecoveryRef.current = now;
      if (isMediaAuthError(error)) {
        void load(true);
        return;
      }
      timerRef.current = setTimeout(
        () => void load(false),
        AUTO_RETRY_DELAY_MS,
      );
    },
    [load],
  );

  const retry = useCallback(() => {
    lastRecoveryRef.current = 0;
    setHasFailed(false);
    void load(false);
  }, [load]);

  const source = useMemo(
    () =>
      loaded && isProtectedVideoReady(loaded.uri, loaded.headers)
        ? {
            uri: loaded.uri,
            type: "m3u8" as const,
            headers: loaded.headers,
            startPosition: Math.floor(loaded.startSeconds * 1000),
            bufferConfig: BUFFER,
          }
        : null,
    [loaded],
  );

  return {
    source,
    attempt: loaded?.attempt ?? 0,
    hasFailed,
    handleError,
    retry,
  };
};
