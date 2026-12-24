export interface UpdateSnooze {
  version: string;
  at: number;
}

/** "Keyinroq" hides the same version for a day. */
export const SNOOZE_MS = 24 * 60 * 60 * 1000;

interface UpdatePresentationInput {
  available: boolean;
  required: boolean;
  latestVersion: string;
}

export const shouldPresentUpdate = (
  { available, required, latestVersion }: UpdatePresentationInput,
  snooze: UpdateSnooze | null,
  now: number,
): boolean => {
  if (required) return true;
  if (!available) return false;
  if (snooze?.version !== latestVersion) return true;
  // A clock moved back must not hide the update for longer.
  return Math.abs(now - snooze.at) >= SNOOZE_MS;
};

const STORES = {
  ios: {
    host: "apps.apple.com",
    url: "https://apps.apple.com/us/app/mathme-modern-learning/id6757635495",
  },
  android: {
    host: "play.google.com",
    url: "https://play.google.com/store/apps/details?id=com.anonymous.onlineedu",
  },
};

/**
 * The store page to open. Any other address is replaced by our own page, so a
 * mistyped link cannot lead elsewhere or leave a required update stuck.
 */
export const resolveStoreUrl = (platform: string, value: string): string => {
  const store = platform === "ios" ? STORES.ios : STORES.android;
  try {
    const url = new URL(value);
    const isStore = url.protocol === "https:" && url.hostname === store.host;
    return isStore ? url.toString() : store.url;
  } catch {
    return store.url;
  }
};
