import { isAxiosError } from "axios";
import { Platform } from "react-native";
import { $axiosBase } from "@/src/services/api/AxiosService";
import { APP_VERSION } from "@/src/services/api/appHeaders";

export interface AppUpdate {
  currentVersion: string;
  latestVersion: string;
  available: boolean;
  /** The app must not be used until it is updated. */
  required: boolean;
  title: string;
  message: string;
  storeUrl: string;
}

interface VersionCheckResponse {
  latestVersion: string;
  updateAvailable: boolean;
  updateRequired: boolean;
  forceUpdate: boolean;
  title?: string | null;
  message?: string | null;
  storeUrl?: string | null;
}

const isVersionCheck = (data: unknown): data is VersionCheckResponse => {
  const value = data as Partial<VersionCheckResponse> | null;
  return (
    typeof value?.latestVersion === "string" &&
    typeof value.updateAvailable === "boolean" &&
    typeof value.updateRequired === "boolean"
  );
};

/**
 * Asks the server whether this build is outdated. Works before sign-in.
 * Null when the admin has not set a version for this platform.
 */
export const checkForUpdate = async (): Promise<AppUpdate | null> => {
  try {
    const { data } = await $axiosBase.get<unknown>("/app-versions/check", {
      params: { platform: Platform.OS, currentVersion: APP_VERSION },
    });
    if (!isVersionCheck(data)) throw new Error("Invalid version payload");

    const required =
      data.updateRequired || (data.forceUpdate && data.updateAvailable);
    return {
      currentVersion: APP_VERSION,
      latestVersion: data.latestVersion,
      available: data.updateAvailable || required,
      required,
      title: data.title?.trim() || "Yangi versiya chiqdi",
      message:
        data.message?.trim() || "Ilovaning yangi versiyasini yuklab oling.",
      storeUrl: data.storeUrl?.trim() ?? "",
    };
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
};
