import * as Linking from "expo-linking";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import Dialog from "@/src/components/dialog/Dialog";
import Button from "@/src/components/ui/Button";
import KeyValue from "@/src/components/ui/KeyValue";
import TextButton from "@/src/components/ui/TextButton";
import { s, usePalette } from "@/src/theme";
import { VersionInfo } from "../services/versionService";
import { validateStoreUrl } from "../services/versionPolicy";

interface UpdateNotificationSheetProps {
  visible: boolean;
  versionInfo: VersionInfo;
  onClose: () => void;
  onUpdateLater: () => void;
}

/** Asks to update from the store. A forced update cannot be dismissed. */
const UpdateNotificationSheet: React.FC<UpdateNotificationSheetProps> = ({
  visible,
  versionInfo,
  onClose,
  onUpdateLater,
}) => {
  const palette = usePalette();

  const handleOptionalClose = () => {
    if (!versionInfo.forceUpdate) onClose();
  };

  const handleUpdateNow = async () => {
    try {
      const storeUrl = validateStoreUrl(Platform.OS, versionInfo.storeUrl);
      if (!storeUrl) {
        console.warn("Rejected untrusted store URL");
        return;
      }

      const supported = await Linking.canOpenURL(storeUrl);
      if (!supported) {
        console.warn("Store URL is not supported on this device");
        return;
      }

      await Linking.openURL(storeUrl);
      if (!versionInfo.forceUpdate) onClose();
    } catch (error) {
      console.warn("Store ochishda xatolik:", error);
    }
  };

  const handleUpdateLater = () => {
    if (versionInfo.forceUpdate) return;
    onUpdateLater();
    onClose();
  };

  const getStoreName = () =>
    Platform.OS === "ios" ? "App Store" : "Google Play Store";

  if (!visible) return null;

  return (
    <Dialog
      visible={visible}
      onRequestClose={handleOptionalClose}
      art="star"
      title="Yangilanish mavjud"
      description="Ilovaning yangi versiyasi chiqdi: yangi funksiyalar, xavfsizlik yaxshilanishlari va tuzatilgan xatolar."
    >
      <View style={[styles.versions, { backgroundColor: palette.inset }]}>
        <KeyValue label="Hozirgi versiya" value={versionInfo.currentVersion} />
        <KeyValue
          label="Yangi versiya"
          value={versionInfo.storeVersion}
          color={palette.success}
        />
      </View>
      <Button
        title={`${getStoreName()} da yangilash`}
        icon="refresh"
        onPress={() => void handleUpdateNow()}
      />
      {versionInfo.forceUpdate ? null : (
        <TextButton
          title="Keyinroq"
          onPress={handleUpdateLater}
          style={styles.later}
        />
      )}
    </Dialog>
  );
};

const styles = StyleSheet.create({
  versions: { borderRadius: s(18), padding: s(14), gap: s(8) },
  later: { alignSelf: "center" },
});

export default UpdateNotificationSheet;
