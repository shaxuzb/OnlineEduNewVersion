import type { ButtonVariant, IllustrationName } from "@/src/theme";

export type AlertType = "default" | "error" | "warning" | "success";

/** Something that takes time: the button shows a spinner until it is over. */
export type AlertWork = {
  /** Runs while the dialog is still open. */
  work: () => Promise<unknown>;
  /** Runs after success, once the dialog has closed. */
  done?: () => void;
  /** Runs after a failure, once the dialog has closed. */
  failed?: (error: unknown) => void;
};

/** A plain function runs once the dialog has closed. */
export type AlertAction = (() => void) | AlertWork;

export interface AlertConfig {
  type?: AlertType;
  title?: string;
  description?: string;
  cancelText?: string;
  okText?: string;
  secondaryText?: string;
  showCancel?: boolean;
  onOk?: AlertAction;
  onCancel?: () => void;
  onSecondary?: AlertAction;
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
