import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React from "react";
import type { AuthStackParamList } from "@/src/navigation/authTypes";
import AuthStepLayout from "../../../components/AuthStepLayout";
import Step1NumberInfo from "../../../components/reset-password/Step1NumberInfo";
import Step2OTPVerification from "../../../components/reset-password/Step2OTPVerification";
import { useResetPassword } from "../../../context/ResetPasswordContext";

interface ResetPasswordScreenContentProps {
  onClose?: () => void;
}

export const ResetPasswordScreenContent: React.FC<
  ResetPasswordScreenContentProps
> = ({ onClose }) => {
  const { currentStep, resetDatas } = useResetPassword();
  const navigation =
    useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  const handleClose = () => {
    resetDatas();
    if (onClose) {
      onClose();
    } else {
      navigation.goBack();
    }
  };

  const isCodeStep = currentStep === 2;

  return (
    <AuthStepLayout
      step={currentStep}
      totalSteps={2}
      art={isCodeStep ? "lock" : "key"}
      compact={isCodeStep}
      onClose={handleClose}
    >
      {isCodeStep ? (
        <Step2OTPVerification onClose={handleClose} />
      ) : (
        <Step1NumberInfo />
      )}
    </AuthStepLayout>
  );
};
