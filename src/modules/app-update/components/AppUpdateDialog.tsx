import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import Dialog from "@/src/components/dialog/Dialog";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import Icon from "@/src/components/ui/Icon";
import TextButton from "@/src/components/ui/TextButton";
import { s, usePalette } from "@/src/theme";
import type { AppUpdate } from "../services/versionService";

type AppUpdateDialogProps = {
  visible: boolean;
  update: AppUpdate;
  storeFailed: boolean;
  onUpdate: () => void;
  onLater: () => void;
};

const STORE = Platform.OS === "ios" ? "App Store" : "Google Play";

/** Asks to update from the store. A required update cannot be dismissed. */
const AppUpdateDialog = ({
  visible,
  update,
  storeFailed,
  onUpdate,
  onLater,
}: AppUpdateDialogProps) => {
  const colors = usePalette().tones.green;

  return (
    <Dialog
      visible={visible}
      // `onLater` does nothing for a required update.
      onRequestClose={onLater}
      art="star"
      title={update.title}
      description={update.message}
    >
      <View
        accessible
        accessibilityLabel={`Sizda ${update.currentVersion}, yangisi ${update.latestVersion}`}
        style={[styles.versions, { backgroundColor: colors.soft }]}
      >
        <AppText weight="bold" color="muted">
          {update.currentVersion}
        </AppText>
        <Icon name="arrowRight" size={s(16)} color={colors.onSoft} />
        <AppText weight="bold" color={colors.onSoft}>
          {update.latestVersion}
        </AppText>
      </View>
      {storeFailed ? (
        <AppText size={14} color="danger" align="center">
          {`${STORE} ochilmadi. Uni o‘zingiz ochib, MathMe ilovasini yangilang.`}
        </AppText>
      ) : update.required ? (
        <AppText size={14} color="muted" align="center">
          Davom etish uchun ilovani yangilang.
        </AppText>
      ) : null}
      <Button title="Yangilash" icon="refresh" onPress={onUpdate} />
      {update.required ? null : (
        <TextButton title="Keyinroq" onPress={onLater} style={styles.later} />
      )}
    </Dialog>
  );
};

const styles = StyleSheet.create({
  versions: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: s(9),
    borderRadius: s(18),
    paddingHorizontal: s(16),
    paddingVertical: s(9),
  },
  later: { alignSelf: "center" },
});

export default AppUpdateDialog;
