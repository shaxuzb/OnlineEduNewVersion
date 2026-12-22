import { Formik, FormikHelpers } from "formik";
import React, { useEffect, useRef, useState } from "react";
import { TextInput } from "react-native";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import OtpBoxes from "@/src/components/ui/OtpBoxes";
import { useOtpInput } from "@/src/hooks/useOtpInput";
import { useResendCountdown } from "@/src/hooks/useResendCountdown";
import { useResetPassword } from "../../context/ResetPasswordContext";
import { passwordResetService } from "../../services/passwordResetService";
import { formatUzbekPhone } from "../../utils/phone";
import AuthForm, { StepButtons } from "../AuthForm";
import { ResendLine } from "../register/Step2OTPVerification";

const Step3Schema = Yup.object().shape({
  code: Yup.string()
    .min(6, "Kod to'liq emas")
    .required("Tasdiqlash kodi majburiy"),
  newPassword: Yup.string()
    .min(5, "Parol kamida 5 ta belgidan iborat bo'lishi kerak")
    // .matches(/[A-Z]/, 'Parol kamida bitta katta harf bo\'lishi kerak')
    // .matches(/[a-z]/, 'Parol kamida bitta kichik harf bo\'lishi kerak')
    // .matches(/[0-9]/, 'Parol kamida bitta raqam bo\'lishi kerak')
    .required("Parol majburiy"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Parollar bir xil emas")
    .required("Parolni takrorlash majburiy"),
});

type ResetValues = {
  code: string;
  newPassword: string;
  confirmPassword: string;
};

/** Keeps the form's `code` equal to the digits typed in the boxes. */
const SyncCode = ({
  code,
  setFieldValue,
}: {
  code: string;
  setFieldValue: FormikHelpers<ResetValues>["setFieldValue"];
}) => {
  useEffect(() => {
    void setFieldValue("code", code);
  }, [code, setFieldValue]);
  return null;
};

interface Step2OTPVerificationProps {
  onClose: () => void;
}

const Step2OTPVerification: React.FC<Step2OTPVerificationProps> = ({
  onClose,
}) => {
  const { resetPasswordData, submitResetPassword, prevStep } =
    useResetPassword();
  const resend = useResendCountdown(180);
  const [isResending, setIsResending] = useState(false);
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);
  const otp = useOtpInput(() => passwordRef.current?.focus());

  const handleSubmit = async (values: {
    code: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    try {
      await submitResetPassword({ ...values, code: values.code });
      Toast.show({
        type: "success", // 'success' | 'error' | 'info'
        text1: "Parol o'zgartirildi",
        text2: "Parol muvofoqiyatli o'zgartirildi",
      });
      onClose();
    } catch {
      Toast.show({
        type: "error", // 'success' | 'error' | 'info'
        text1: "Xatolik",
        text2: "No'malum hatolik",
      });
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);

    try {
      // Simulate resend API call
      await passwordResetService.requestPublic(resetPasswordData.phone);

      resend.restart();
      Toast.show({
        type: "success", // 'success' | 'error' | 'info'
        text1: "Muvaffaqiyat",
        text2: "Tasdiqlash kodi qayta yuborildi",
      });
    } catch {
      Toast.show({
        type: "error", // 'success' | 'error' | 'info'
        text1: "Xatolik",
        text2: "Kodni qayta yuborishda xatolik yuz berdi",
      });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <Formik
      initialValues={{
        newPassword: resetPasswordData.newPassword,
        code: "",
        confirmPassword: resetPasswordData.confirmPassword,
      }}
      validationSchema={Step3Schema}
      onSubmit={handleSubmit}
    >
      {({
        handleChange,
        handleBlur,
        handleSubmit,
        setFieldValue,
        values,
        isSubmitting,
        errors,
        touched,
        isValid,
      }) => (
        <AuthForm
          title="Yangi parol"
          subtitle={`${formatUzbekPhone(resetPasswordData.phone)} raqamiga kod yubordik`}
        >
          <SyncCode code={otp.code} setFieldValue={setFieldValue} />
          <OtpBoxes otp={otp} disabled={isSubmitting} />
          <ResendLine
            label={resend.label}
            canResend={resend.canResend}
            isResending={isResending}
            onResend={handleResendCode}
          />
          <Field
            ref={passwordRef}
            label="Yangi parol"
            icon="lock"
            password
            placeholder="Kamida 5 ta belgi"
            value={values.newPassword}
            onChangeText={handleChange("newPassword")}
            onBlur={handleBlur("newPassword")}
            error={touched.newPassword && errors.newPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
          />
          <Field
            ref={confirmRef}
            label="Parolni takrorlang"
            icon="lock"
            password
            placeholder="Parolni qayta kiriting"
            value={values.confirmPassword}
            onChangeText={handleChange("confirmPassword")}
            onBlur={handleBlur("confirmPassword")}
            error={touched.confirmPassword && errors.confirmPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="done"
            onSubmitEditing={() => handleSubmit()}
          />
          <StepButtons>
            <Button
              title="Orqaga"
              variant="secondary"
              icon="chevronLeft"
              onPress={prevStep}
              disabled={isSubmitting}
              style={{ flex: 1 }}
            />
            <Button
              title="Saqlash"
              trailingIcon="check"
              onPress={() => handleSubmit()}
              loading={isSubmitting}
              disabled={isSubmitting || !isValid || values.code.length !== 6}
              style={{ flex: 1.5 }}
            />
          </StepButtons>
        </AuthForm>
      )}
    </Formik>
  );
};

export default Step2OTPVerification;
