import React from "react";
import { RegisterProvider } from "../../context/RegisterContext";
import { RegisterScreenContent } from "./components/RegisterScreenContent";

// Main component with provider
interface RegisterScreenProps {
  onClose?: () => void;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ onClose }) => {
  return (
    <RegisterProvider>
      <RegisterScreenContent onClose={onClose} />
    </RegisterProvider>
  );
};

export default RegisterScreen;
