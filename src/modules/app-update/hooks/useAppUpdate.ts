import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking, Platform } from "react-native";
import {
  resolveStoreUrl,
  shouldPresentUpdate,
  UpdateSnooze,
} from "../services/versionPolicy";
import { AppUpdate, checkForUpdate } from "../services/versionService";

const SNOOZE_KEY = "@update_snooze";
/** How often returning to the app checks again. */
const RECHECK_MS = 30 * 60 * 1000;

const readSnooze = async (): Promise<UpdateSnooze | null> => {
  try {
    const saved = await AsyncStorage.getItem(SNOOZE_KEY);
    return saved ? (JSON.parse(saved) as UpdateSnooze) : null;
  } catch {
    return null;
  }
};

/**
 * Checks the version at launch and when the app is reopened later. A failed
 * check never blocks the app; the next return to it tries again.
 */
export const useAppUpdate = () => {
  const [update, setUpdate] = useState<AppUpdate | null>(null);
  const [visible, setVisible] = useState(false);
  const [storeFailed, setStoreFailed] = useState(false);
  const checkedAt = useRef(0);
  const isChecking = useRef(false);

  const check = useCallback(async () => {
    if (isChecking.current) return;
    isChecking.current = true;
    try {
      const next = await checkForUpdate();
      const snooze = await readSnooze();
      checkedAt.current = Date.now();
      // The dialog fades out with its text, so the last update stays.
      if (next) setUpdate(next);
      setVisible(!!next && shouldPresentUpdate(next, snooze, Date.now()));
    } catch (error) {
      console.warn("Version check failed:", error);
    } finally {
      isChecking.current = false;
    }
  }, []);

  useEffect(() => {
    void check();
    const subscription = AppState.addEventListener("change", (state) => {
      const isDue = Math.abs(Date.now() - checkedAt.current) > RECHECK_MS;
      if (state === "active" && isDue) void check();
    });
    return () => subscription.remove();
  }, [check]);

  const openStore = useCallback(async () => {
    if (!update) return;
    try {
      setStoreFailed(false);
      await Linking.openURL(resolveStoreUrl(Platform.OS, update.storeUrl));
    } catch {
      setStoreFailed(true);
    }
  }, [update]);

  const postpone = useCallback(() => {
    if (!update || update.required) return;
    setVisible(false);
    const snooze: UpdateSnooze = {
      version: update.latestVersion,
      at: Date.now(),
    };
    AsyncStorage.setItem(SNOOZE_KEY, JSON.stringify(snooze)).catch(
      () => undefined,
    );
  }, [update]);

  return { update, visible, storeFailed, openStore, postpone };
};
