import type { ButtonVariant, IllustrationName } from "@/src/theme";

export type AlertType = "default" | "error" | "warning" | "success";

export interface AlertConfig {
  type?: AlertType;
  title?: string;
  description?: string;
  cancelText?: string;
  okText?: string;
  secondaryText?: string;
  showCancel?: boolean;
  onOk?: () => void;
  onCancel?: () => void;
  onSecondary?: () => void;
  /** Replaces the art of the alert type. */
  art?: IllustrationName;
  /** Replaces the button color of the alert type. */
  okVariant?: ButtonVariant;
}

type Listener = (config: AlertConfig | null) => void;

let listener: Listener | null = null;

export const alertService = {
  subscribe(fn: Listener) {
    listener = fn;
  },
  unsubscribe() {
    listener = null;
  },
  open(config: AlertConfig) {
    listener?.(config);
  },
  close() {
    listener?.(null);
  },
};
