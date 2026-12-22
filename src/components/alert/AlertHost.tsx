import React, { memo, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { ButtonVariant, IllustrationName, s } from "@/src/theme";
import Dialog from "../dialog/Dialog";
import Button from "../ui/Button";
import TextButton from "../ui/TextButton";
import { AlertConfig, alertService, AlertType } from "./alertService";

type AlertPreset = {
  art: IllustrationName;
  title: string;
  button: ButtonVariant;
};

const PRESETS: Record<AlertType, AlertPreset> = {
  default: { art: "chat", title: "Ma’lumot", button: "primary" },
  error: { art: "shield", title: "Xatolik", button: "danger" },
  warning: { art: "bell", title: "Ogohlantirish", button: "primary" },
  success: { art: "done", title: "Muvaffaqiyatli", button: "success" },
};

/** Shows the dialog that `alertService.open` asks for. Mounted once. */
const AlertHost = () => {
  const [config, setConfig] = useState<AlertConfig | null>(null);

  useEffect(() => {
    alertService.subscribe(setConfig);
    return () => alertService.unsubscribe();
  }, []);

  if (!config) return null;

  const preset = PRESETS[config.type ?? "default"];
  const showCancel = config.showCancel ?? true;
  const cancelText = config.cancelText ?? "Bekor qilish";
  const hasSecondary = Boolean(config.secondaryText && config.onSecondary);

  const run = (action?: () => void) => () => {
    // Closed first: the action itself may open the next dialog.
    alertService.close();
    action?.();
  };

  const okButton = (
    <Button
      title={config.okText ?? "OK"}
      variant={config.okVariant ?? preset.button}
      onPress={run(config.onOk)}
      style={hasSecondary ? undefined : styles.wide}
    />
  );

  return (
    <Dialog
      art={config.art ?? preset.art}
      title={config.title ?? preset.title}
      description={config.description}
      onRequestClose={() => alertService.close()}
    >
      {hasSecondary ? (
        <>
          {okButton}
          <Button
            title={config.secondaryText ?? ""}
            variant="secondary"
            onPress={run(config.onSecondary)}
          />
          {showCancel ? (
            <TextButton
              title={cancelText}
              color="muted"
              onPress={run(config.onCancel)}
            />
          ) : null}
        </>
      ) : (
        <View style={styles.row}>
          {showCancel ? (
            <Button
              title={cancelText}
              variant="secondary"
              onPress={run(config.onCancel)}
              style={styles.narrow}
            />
          ) : null}
          {okButton}
        </View>
      )}
    </Dialog>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: s(12) },
  narrow: { flex: 1 },
  wide: { flex: 1.15 },
});

export default memo(AlertHost);
