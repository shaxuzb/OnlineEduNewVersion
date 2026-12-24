import * as Application from "expo-application";
import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";

/** Version from the installed build, for example "1.1.0". */
export const APP_VERSION = Application.nativeApplicationVersion ?? "";

let headers: Promise<Record<string, string>> | null = null;

const buildHeaders = async () => {
  const deviceId = await DeviceInfo.getUniqueId().catch(() => "");
  const values = {
    "X-App-Version": APP_VERSION,
    "X-Platform": Platform.OS,
    "X-App-Build": Application.nativeBuildVersion,
    "X-Device-Id": deviceId,
  };
  return Object.fromEntries(
    Object.entries(values).filter((entry): entry is [string, string] =>
      Boolean(entry[1]),
    ),
  );
};

/** Tells the server which build is calling; the admin panel counts these. */
export const getAppHeaders = () => (headers ??= buildHeaders());
