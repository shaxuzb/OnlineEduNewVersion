import React, { memo } from "react";
import type { IllustrationName } from "@/src/theme";
import Dialog from "../dialog/Dialog";
import Button from "../ui/Button";

type EmptyModalProps = {
  visible: boolean;
  onBack: () => void;
  art?: IllustrationName;
  title?: string;
  description?: string;
};

/** Says that something has not been uploaded yet. */
const EmptyModal = ({
  visible,
  onBack,
  art = "folder",
  title = "Hozircha mavjud emas",
  description = "Test hali yuklanmagan. Yuklanganda sizga xabar beramiz.",
}: EmptyModalProps) => (
  <Dialog
    visible={visible}
    onRequestClose={onBack}
    art={art}
    title={title}
    description={description}
  >
    <Button title="Orqaga" icon="chevronLeft" onPress={onBack} />
  </Dialog>
);

export default memo(EmptyModal);
