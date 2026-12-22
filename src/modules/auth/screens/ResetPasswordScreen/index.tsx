import React from "react";
import { ResetPasswordProvider } from "../../context/ResetPasswordContext";
import { ResetPasswordScreenContent } from "./components/ResetPasswordScreenContent";

// Main component with provider
interface ResetPasswordScreenProps {
  onClose?: () => void;
}

const ResetPasswordScreen: React.FC<ResetPasswordScreenProps> = ({
  onClose,
}) => {
  return (
    <ResetPasswordProvider>
      <ResetPasswordScreenContent onClose={onClose} />
    </ResetPasswordProvider>
  );
};

export default ResetPasswordScreen;
