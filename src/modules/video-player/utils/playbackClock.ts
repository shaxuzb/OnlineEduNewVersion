export type PlaybackTime = {
  current: number;
  duration: number;
  buffered: number;
};

export type PlaybackClock = {
  get: () => PlaybackTime;
  set: (next: Partial<PlaybackTime>) => void;
  subscribe: (listener: () => void) => () => void;
};

/**
 * Playback position kept outside React state. Only the progress bar listens,
 * so the video and its controls never redraw while it plays.
 */
export const createPlaybackClock = (): PlaybackClock => {
  let time: PlaybackTime = { current: 0, duration: 0, buffered: 0 };
  const listeners = new Set<() => void>();
  return {
    get: () => time,
    set: (next) => {
      time = { ...time, ...next };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

/** How long the bar waits for a seek before it follows the player again. */
export const SEEK_TIMEOUT_MS = 3000;
const SEEK_TOLERANCE_S = 1.5;

export type PendingSeek = { target: number; at: number } | null;

/**
 * Right after a seek the player still reports the old position. Those reports
 * are skipped, but never forever: a lost "seek done" event cannot freeze the
 * bar.
 */
export const isStaleProgress = (
  pending: PendingSeek,
  position: number,
  now: number,
): boolean =>
  pending !== null &&
  now - pending.at < SEEK_TIMEOUT_MS &&
  Math.abs(position - pending.target) > SEEK_TOLERANCE_S;

export const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

/** The same shape as the longest time of a video, in its widest digits. */
export const widestTime = (duration: number): string =>
  formatTime(duration).replace(/\d/g, "0");
