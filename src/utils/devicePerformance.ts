import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";

/**
 * Device tier, decided once at startup.
 *
 * Budget Android phones (Redmi Note 9, Galaxy A1x and alike: 4 GB of RAM or
 * less, Mali/PowerVR GPUs) drop frames on large blurred shadows and on
 * endless decorative animations. On such phones the UI keeps its look but
 * uses lighter shadows and static decorations.
 */
const LOW_END_RAM_BYTES = 4.5 * 1024 ** 3;

const detectLowEnd = (): boolean => {
  if (Platform.OS !== "android") return false;
  try {
    if (DeviceInfo.isLowRamDevice?.()) return true;
    return DeviceInfo.getTotalMemorySync() < LOW_END_RAM_BYTES;
  } catch {
    return false;
  }
};

export const isLowEndDevice: boolean = detectLowEnd();

/**
 * Lighter version of a CSS `box-shadow` for low-end phones: blur radius and
 * offset are halved, which keeps the shape but costs much less GPU time.
 * On other devices the value is returned unchanged.
 */
export const liteShadow = <T extends string | undefined>(value: T): T => {
  if (!isLowEndDevice || !value) return value;
  // Each "<x>px <y>px <blur>px" of an outer shadow; inset ones stay as is.
  return value.replace(
    /(inset\s+)?(-?\d*\.?\d+)px\s+(-?\d*\.?\d+)px\s+(\d*\.?\d+)px/g,
    (match, inset: string | undefined, x: string, y: string, blur: string) =>
      inset
        ? match
        : `${Number(x) / 2}px ${Number(y) / 2}px ${Number(blur) / 2}px`,
  ) as T;
};
