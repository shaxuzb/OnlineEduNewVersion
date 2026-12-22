import React from "react";
import { StyleSheet } from "react-native";
import { alertService } from "@/src/components/alert/alertService";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import OtpBoxes from "@/src/components/ui/OtpBoxes";
import TextButton from "@/src/components/ui/TextButton";
import { useOtpInput } from "@/src/hooks/useOtpInput";
import { useSubmitLock } from "@/src/hooks/useSubmitLock";
import { getApiMessage } from "@/src/services/api/apiError";
import { useResendCountdown } from "@/src/hooks/useResendCountdown";
import { s } from "@/src/theme";
import { useRegister } from "../../context/RegisterContext";
import { registrationService } from "../../services/registrationService";
import { formatUzbekPhone } from "../../utils/phone";
import AuthForm, { StepButtons } from "../AuthForm";

const Step2OTPVerification: React.FC = () => {
  const { registerData, setOtpData, nextStep, prevStep } = useRegister();
  const resend = useResendCountdown(60);
  const verifyLock = useSubmitLock();
  const resendLock = useSubmitLock();

  const verify = async (code: string) => {
    try {
      const ok = await registrationService.verifySms(
        registerData.phoneNumber,
        code,
      );
      if (!ok) {
        alertService.open({
          type: "error",
          description: "Noto'g'ri kod kiritildi",
          showCancel: false,
        });
        otp.clear();
        return;
      }
      // Remembered for `account/register`, which is sent only after this.
      setOtpData({
        code,
        phoneNumber: registerData.phoneNumber,
        countdown: 0,
      });
      nextStep();
    } catch (error) {
      alertService.open({
        type: "error",
        description:
          getApiMessage(error) ?? "Kodni tasdiqlashda xatolik yuz berdi",
        showCancel: false,
      });
      otp.clear();
    }
  };

  // Autofill and the button can both fire: only one check goes out.
  const handleVerifyOtp = (code: string) => {
    if (code.length !== 6) return;
    void verifyLock.run(() => verify(code));
  };

  const otp = useOtpInput(handleVerifyOtp);

  const handleResendCode = () =>
    resendLock.run(async () => {
      try {
        await registrationService.resendSms(registerData.phoneNumber);
        resend.restart();
        otp.clear();
        alertService.open({
          type: "success",
          description: "Tasdiqlash kodi qayta yuborildi",
          showCancel: false,
        });
      } catch (error) {
        alertService.open({
          type: "error",
          description:
            getApiMessage(error) ?? "Kodni qayta yuborishda xatolik yuz berdi",
          showCancel: false,
        });
      }
    });

  const handleManualVerify = () => {
    if (otp.code.length === 6) {
      handleVerifyOtp(otp.code);
    } else {
      alertService.open({
        type: "error",
        description: "6 raqamli kodni to'liq kiriting",
        showCancel: false,
      });
    }
  };

  const isVerifying = verifyLock.busy;
  const isResending = resendLock.busy;

  return (
    <AuthForm
      title="SMS kodni kiriting"
      subtitle={`${formatUzbekPhone(registerData.phoneNumber)} raqamiga kod yubordik`}
    >
      <OtpBoxes otp={otp} disabled={isVerifying} />
      <ResendLine
        label={resend.label}
        canResend={resend.canResend}
        isResending={isResending || isVerifying}
        onResend={() => void handleResendCode()}
      />
      <StepButtons>
        <Button
          title="Orqaga"
          variant="secondary"
          icon="chevronLeft"
          onPress={prevStep}
          disabled={isVerifying || isResending}
          style={{ flex: 1 }}
        />
        <Button
          title="Tasdiqlash"
          trailingIcon="arrowRight"
          onPress={handleManualVerify}
          loading={isVerifying}
          disabled={isVerifying || otp.code.length !== 6}
          style={{ flex: 1.5 }}
        />
      </StepButtons>
    </AuthForm>
  );
};

type ResendLineProps = {
  label: string;
  canResend: boolean;
  isResending: boolean;
  onResend: () => void;
};

/** Countdown to the next SMS, then the button that sends it. */
export const ResendLine = ({
  label,
  canResend,
  isResending,
  onResend,
}: ResendLineProps) =>
  canResend ? (
    <TextButton
      title="Kodni qayta yuborish"
      icon="refresh"
      onPress={onResend}
      disabled={isResending}
      style={styles.resend}
    />
  ) : (
    <AppText
      size={15.5}
      color="muted"
      align="center"
      accessibilityLiveRegion="polite"
    >
      {"Qayta yuborish: "}
      <AppText size={15.5} weight="bold" color="primary">
        {label}
      </AppText>
    </AppText>
  );

const styles = StyleSheet.create({
  resend: { alignSelf: "center", paddingVertical: s(4) },
});

export default Step2OTPVerification;
