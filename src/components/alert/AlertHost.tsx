import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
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

/** Longest an iOS dialog takes to fade out, in case `onDismiss` never comes. */
const IOS_DISMISS_FALLBACK_MS = 700;

/** Shows the dialog that `alertService.open` asks for. Mounted once. */
const AlertHost = () => {
  // The last dialog stays rendered while it fades out.
  const [config, setConfig] = useState<AlertConfig | null>(null);
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const pendingActionRef = useRef<(() => void) | undefined>(undefined);
  const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Runs the button's action once the dialog is gone. On iOS a modal that is
  // still closing while its action swaps the screens under it (logging out,
  // resetting navigation) loses the view controller that presented it, and
  // the app crashes.
  const finishClosing = useCallback(() => {
    if (fallbackRef.current) {
      clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }
    if (!visibleRef.current) setConfig(null);
    const action = pendingActionRef.current;
    pendingActionRef.current = undefined;
    action?.();
  }, []);

  useEffect(() => {
    alertService.subscribe((next) => {
      visibleRef.current = next !== null;
      if (next) {
        setConfig(next);
        setVisible(true);
        return;
      }
      setVisible(false);
      if (Platform.OS === "ios") {
        fallbackRef.current ??= setTimeout(
          finishClosing,
          IOS_DISMISS_FALLBACK_MS,
        );
      } else {
        finishClosing();
      }
    });
    return () => {
      alertService.unsubscribe();
      if (fallbackRef.current) clearTimeout(fallbackRef.current);
    };
  }, [finishClosing]);

  if (!config) return null;

  const preset = PRESETS[config.type ?? "default"];
  const showCancel = config.showCancel ?? true;
  const cancelText = config.cancelText ?? "Bekor qilish";
  const hasSecondary = Boolean(config.secondaryText && config.onSecondary);

  const run = (action?: () => void) => () => {
    if (!visibleRef.current) return;
    // Runs after the dialog has closed: the action may open the next one.
    pendingActionRef.current = action;
    alertService.close();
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
      visible={visible}
      onRequestClose={() => alertService.close()}
      onDismiss={finishClosing}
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
