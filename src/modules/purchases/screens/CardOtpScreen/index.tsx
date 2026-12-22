import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Toast from "react-native-toast-message";
import { Screen } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Floating from "@/src/components/ui/Floating";
import OtpBoxes from "@/src/components/ui/OtpBoxes";
import TextButton from "@/src/components/ui/TextButton";
import { useAuth } from "@/src/context/AuthContext";
import { useOtpInput } from "@/src/hooks/useOtpInput";
import { useResendCountdown } from "@/src/hooks/useResendCountdown";
import { PurchaseStackParamList } from "@/src/navigation/purchaseTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { s } from "@/src/theme";
import getQueryClient from "@/src/utils/helpers/queryClient";
import { purchaseService } from "../../services/purchaseService";
import { invalidateAfterSuccessfulPayment } from "../../utils/paymentCache";

type Props = NativeStackScreenProps<
  PurchaseStackParamList,
  "OTPCardVerification"
>;

const RESEND_DELAY_SECONDS = 60;

const OTPCardVerification = ({ navigation, route }: Props) => {
  const queries = getQueryClient();
  const { refetchPlan } = useAuth();
  const { phoneNumber, orderId } = route.params;
  const resend = useResendCountdown(RESEND_DELAY_SECONDS);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const handleVerifyOtp = async (code: string) => {
    setIsVerifying(true);
    try {
      await purchaseService.verifyCardPayment(orderId, code);
      await invalidateAfterSuccessfulPayment(queries);

      Toast.show({
        type: "success",
        text1: "Muvaffaqiyatli!",
        text2: "To'lov amalga oshirildi",
      });

      const rootNavigation =
        navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

      if (rootNavigation) {
        rootNavigation.reset({
          index: 0,
          routes: [
            {
              name: "MainTabs",
              params: {
                screen: "Courses",
                params: { screen: "CoursesList" },
              },
            },
          ],
        });
      } else {
        console.warn("[PaymentOTP] Root navigation is unavailable");
      }

      refetchPlan();
    } catch {
      Toast.show({
        type: "error",
        text1: "Xatolik",
        text2: "Kodni tasdiqlashda xatolik yuz berdi",
      });
      otp.clear();
    } finally {
      setIsVerifying(false);
    }
  };

  const otp = useOtpInput((code) => void handleVerifyOtp(code));

  const handleResendCode = async () => {
    setIsResending(true);
    try {
      await purchaseService.resendCardSms(orderId);

      resend.restart();
      otp.clear();

      Toast.show({
        type: "success",
        text1: "SMS yuborildi!",
        text2: "Tasdiqlash kodi yuborildi",
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Xatolik",
        text2: "SMS yuborishda xatolik yuz berdi",
      });
    } finally {
      setIsResending(false);
    }
  };

  const handleManualVerify = () => {
    const fullCode = otp.code;
    if (fullCode.length === 6) {
      void handleVerifyOtp(fullCode);
    } else {
      Toast.show({
        type: "error",
        text1: "Xatolik",
        text2: "6 raqamli kodni to'liq kiriting",
      });
    }
  };

  const maskedPhone = phoneNumber
    ? phoneNumber.replace(/(\d{3})(\d{2})(\d{3})(\d{2})/, "$1 ** *** $4")
    : "**********";

  return (
    <Screen
      title="SMS tasdiqlash"
      hero={
        <View style={styles.hero}>
          <Ball tone="blue" size={s(16)} style={styles.ballA} />
          <Ball tone="violet" size={s(20)} style={styles.ballB} />
          <Appear kind="pop">
            <Floating>
              <Art name="phone" size={186} />
            </Floating>
          </Appear>
        </View>
      }
    >
      <KeyboardAwareScrollView
        ScrollViewComponent={ScrollView}
        bottomOffset={s(24)}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Appear style={styles.header}>
          <AppText
            accessibilityRole="header"
            size={25}
            weight="bold"
            color="heading"
            align="center"
          >
            Kodni kiriting
          </AppText>
          <AppText size={15} color="muted" align="center">
            {`${maskedPhone} raqamiga SMS yubordik`}
          </AppText>
        </Appear>

        <Appear delay={80} style={styles.body}>
          <OtpBoxes otp={otp} disabled={isVerifying} />

          {resend.canResend ? null : (
            <Card style={styles.timer}>
              <Art name="clock" size={66} />
              <View>
                <AppText size={14} color="muted">
                  Qayta yuborish mumkin
                </AppText>
                <AppText
                  size={21}
                  weight="bold"
                  color="primary"
                  accessibilityLiveRegion="polite"
                >
                  {resend.label}
                </AppText>
              </View>
            </Card>
          )}

          <Button
            title="Tasdiqlash"
            trailingIcon="check"
            onPress={handleManualVerify}
            loading={isVerifying}
            disabled={isVerifying || otp.code.length !== 6}
          />

          <View style={styles.resend}>
            <AppText size={15} color="muted">
              SMS kelmadimi?
            </AppText>
            <TextButton
              title="Kodni qayta yuborish"
              onPress={() => void handleResendCode()}
              disabled={!resend.canResend || isResending}
            />
          </View>

          <AppText size={13} color="muted" align="center">
            SMS kodi 5 daqiqa davomida amal qiladi.
          </AppText>
        </Appear>
      </KeyboardAwareScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { height: s(180), alignItems: "center" },
  ballA: { position: "absolute", left: s(48), top: s(36) },
  ballB: { position: "absolute", right: s(44), top: s(22) },
  content: {
    paddingHorizontal: s(20),
    paddingTop: s(26),
    paddingBottom: s(40),
    gap: s(18),
  },
  header: { alignItems: "center", gap: s(5) },
  body: { gap: s(18) },
  timer: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(6),
    paddingVertical: s(8),
    paddingLeft: s(6),
    paddingRight: s(16),
  },
  resend: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: s(6),
    flexWrap: "wrap",
  },
});

export default OTPCardVerification;
