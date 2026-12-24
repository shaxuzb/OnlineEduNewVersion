import React, { memo, useCallback, useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { ButtonVariant, IllustrationName, s } from "@/src/theme";
import { nextPaint } from "@/src/utils/helpers/nextPaint";
import Dialog from "../dialog/Dialog";
import Button from "../ui/Button";
import TextButton from "../ui/TextButton";
import {
  AlertAction,
  AlertConfig,
  alertService,
  AlertType,
} from "./alertService";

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

type BusyButton = "ok" | "secondary";

/** Shows the dialog that `alertService.open` asks for. Mounted once. */
const AlertHost = () => {
  // The last dialog stays rendered while it fades out.
  const [config, setConfig] = useState<AlertConfig | null>(null);
  const [visible, setVisible] = useState(false);
  const [busyButton, setBusyButton] = useState<BusyButton | null>(null);
  const visibleRef = useRef(false);
  const isBusyRef = useRef(false);
  // Counts dialogs, so work can tell whether its own is still the open one.
  const dialogIdRef = useRef(0);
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
      isBusyRef.current = false;
      if (next) {
        dialogIdRef.current += 1;
        setBusyButton(null);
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

  /** Closes the dialog, then runs the action: it may open the next one. */
  const closeThen = (action?: () => void) => {
    pendingActionRef.current = action;
    alertService.close();
  };

  const run =
    (action?: AlertAction, button: BusyButton = "ok") =>
    () => {
      if (!visibleRef.current || isBusyRef.current) return;
      if (typeof action !== "object") {
        closeThen(action);
        return;
      }

      const dialogId = dialogIdRef.current;
      isBusyRef.current = true;
      setBusyButton(button);
      // The spinner appears before work that may hold up the JS thread.
      void nextPaint()
        .then(action.work)
        .then(
          () => action.done,
          (error: unknown) => () => action.failed?.(error),
        )
        .then((next) => {
          const isOpen = visibleRef.current && dialogIdRef.current === dialogId;
          if (isOpen) closeThen(next);
          else next?.();
        });
    };

  const requestClose = () => {
    if (!isBusyRef.current) alertService.close();
  };

  const okButton = (
    <Button
      title={config.okText ?? "OK"}
      variant={config.okVariant ?? preset.button}
      onPress={run(config.onOk)}
      loading={busyButton === "ok"}
      disabled={busyButton === "secondary"}
      style={hasSecondary ? undefined : styles.wide}
    />
  );

  return (
    <Dialog
      art={config.art ?? preset.art}
      title={config.title ?? preset.title}
      description={config.description}
      visible={visible}
      onRequestClose={requestClose}
      onDismiss={finishClosing}
    >
      {hasSecondary ? (
        <>
          {okButton}
          <Button
            title={config.secondaryText ?? ""}
            variant="secondary"
            onPress={run(config.onSecondary, "secondary")}
            loading={busyButton === "secondary"}
            disabled={busyButton === "ok"}
          />
          {showCancel ? (
            <TextButton
              title={cancelText}
              color="muted"
              onPress={run(config.onCancel)}
              disabled={busyButton !== null}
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
              disabled={busyButton !== null}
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
