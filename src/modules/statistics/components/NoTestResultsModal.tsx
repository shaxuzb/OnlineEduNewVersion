import React, { memo } from "react";
import EmptyModal from "@/src/components/feedback/EmptyModal";

type NoTestResultsModalProps = { visible: boolean; onClose: () => void };

/** Shown for a theme whose test has not been solved yet. */
const NoTestResultsModal = ({ visible, onClose }: NoTestResultsModalProps) => (
  <EmptyModal
    visible={visible}
    onBack={onClose}
    art="test"
    title="Testni yeching!"
    description="Avval ushbu mavzuning testini yechishingiz kerak."
  />
);

export default memo(NoTestResultsModal);
