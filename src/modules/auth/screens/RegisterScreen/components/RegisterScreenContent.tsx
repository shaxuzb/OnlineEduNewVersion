import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import type { AuthStackParamList } from "@/src/navigation/authTypes";
import { IllustrationName } from "@/src/theme";
import AuthStepLayout from "../../../components/AuthStepLayout";
import Step1PersonalInfo from "../../../components/register/Step1PersonalInfo";
import Step2ContactInfo from "../../../components/register/Step2ContactInfo";
import Step2OTPVerification from "../../../components/register/Step2OTPVerification";
import Step3LoginCredentials from "../../../components/register/Step3LoginCredentials";
import SuccessScreen from "../../../components/register/SuccessScreen";
import { useRegister } from "../../../context/RegisterContext";

const ARTS: Record<number, IllustrationName> = {
  1: "user",
  2: "phone",
  3: "chat",
  4: "lock",
};

interface RegisterScreenContentProps {
  onClose?: () => void;
}

export const RegisterScreenContent: React.FC<RegisterScreenContentProps> = ({
  onClose,
}) => {
  const { currentStep, resetRegistration } = useRegister();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const handleClose = () => {
    resetRegistration();
    if (onClose) {
      onClose();
    } else {
      navigation.goBack();
    }
  };

  if (currentStep === 5) return <SuccessScreen />;

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 2:
        return <Step2ContactInfo />;
      case 3:
        return <Step2OTPVerification />;
      case 4:
        return <Step3LoginCredentials onClose={handleClose} />;
      default:
        return <Step1PersonalInfo />;
    }
  };

  return (
    <AuthStepLayout
      step={currentStep}
      totalSteps={4}
      art={ARTS[currentStep] ?? "user"}
      compact={currentStep === 4}
      onClose={handleClose}
    >
      {renderCurrentStep()}
    </AuthStepLayout>
  );
};
