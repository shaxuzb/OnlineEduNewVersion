import React from "react";
import { useAppUpdate } from "../hooks/useAppUpdate";
import AppUpdateDialog from "./AppUpdateDialog";

type AppUpdateGateProps = {
  /** False while the splash covers the app: the dialog waits for it. */
  isReady: boolean;
};

/** Checks the app version and shows the update dialog over any screen. */
const AppUpdateGate = ({ isReady }: AppUpdateGateProps) => {
  const { update, visible, storeFailed, openStore, postpone } = useAppUpdate();
  if (!update) return null;

  return (
    <AppUpdateDialog
      visible={visible && isReady}
      update={update}
      storeFailed={storeFailed}
      onUpdate={openStore}
      onLater={postpone}
    />
  );
};

export default AppUpdateGate;
