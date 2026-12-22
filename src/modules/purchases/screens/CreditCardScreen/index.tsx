import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Formik } from "formik";
import React, { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import KeyValue from "@/src/components/ui/KeyValue";
import { PurchaseStackParamList } from "@/src/navigation/purchaseTypes";
import { getApiStatus } from "@/src/services/api/apiError";
import { formatPrice as groupDigits } from "@/src/utils";
import { s, usePalette } from "@/src/theme";
import CardPreview from "../../components/CardPreview";
import CreditCardInput from "../../components/CreditCardInput";
import { usePurchase } from "../../context/PurchaseContext";
import { purchaseService } from "../../services/purchaseService";
import {
  isValidCardNumber,
  isValidExpiry,
  normalizeCardNumber,
} from "../../utils/cardValidation";

const ValidationScheme = Yup.object().shape({
  number: Yup.string()
    .required("Karta raqam majburiy")
    .test("valid-card-number", "Karta raqami noto'g'ri", (value) =>
      Boolean(value && isValidCardNumber(value)),
    ),
  expire: Yup.string()
    .required("Muddati majburiy")
    .test("valid-expiry", "Karta muddati noto'g'ri yoki o'tgan", (value) =>
      Boolean(value && isValidExpiry(value)),
    ),
});

type Props = NativeStackScreenProps<PurchaseStackParamList, "CreditCardScreen">;

const formatPrice = (price: number) => `${groupDigits(price)} so‘m`;

export default function CreditCardScreen({ navigation, route }: Props) {
  const palette = usePalette();
  const contentStyle = useSheetContentStyle(15);
  const { selectedItem, submitPurchase } = usePurchase();
  const [loading, setLoading] = useState(false);
  const { paymentType } = route.params;
  const price = selectedItem?.price ?? 0;

  const handleSendSms = async (orderId: number) => {
    try {
      const data = await purchaseService.sendCardSms(orderId);
      navigation.navigate("OTPCardVerification", {
        orderId,
        phoneNumber: data.phone,
      });
      Toast.show({
        type: "success",
        text1: "SMS yuborildi!",
        text2: "Tasdiqlash kodi yuborildi",
      });
    } catch (error: unknown) {
      if (getApiStatus(error) === 400) {
        Toast.show({
          type: "error",
          text1: "SMS yuborilgan",
          text2: "SMS allaqachon yuborilgan",
        });
        return;
      }
      Toast.show({
        type: "error",
        text1: "Xatolik",
        text2: "SMS yuborishda xatolik yuz berdi",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: { number: string; expire: string }) => {
    if (!selectedItem) {
      Toast.show({
        type: "error",
        text1: "Obuna rejasi tanlanmagan",
        text2: "Qaytadan obuna rejasini tanlang",
      });
      return;
    }

    setLoading(true);

    try {
      const data = await submitPurchase({
        values: {
          planId: selectedItem.id,
          paymentType: paymentType.toString(),
          card: {
            expire: values.expire.replace(/\D/g, ""),
            number: normalizeCardNumber(values.number),
          },
        },
      });

      await handleSendSms(data.id);
    } catch {
      setLoading(false);
      Toast.show({
        type: "error",
        text1: "Sotib olishda xatolik yuz berdi!",
      });
    }
  };

  return (
    <Formik
      initialValues={{ number: "", expire: "" }}
      validationSchema={ValidationScheme}
      onSubmit={handleSubmit}
    >
      {({ setFieldValue, handleBlur, values, errors, touched, submitForm }) => (
        <Screen
          title="Karta orqali to‘lash"
          hero={
            <Appear kind="pop" style={styles.hero}>
              <CardPreview number={values.number} expire={values.expire} />
            </Appear>
          }
          footer={
            <View style={styles.footer}>
              <Button
                title={`To‘lash, ${formatPrice(price)}`}
                icon="lock"
                onPress={() => void submitForm()}
                loading={loading}
                disabled={loading}
              />
              <AppText size={13} color="muted" align="center">
                To‘lash tugmasini bosib, foydalanish shartlariga rozilik
                bildirasiz.
              </AppText>
            </View>
          }
        >
          <KeyboardAwareScrollView
            ScrollViewComponent={ScrollView}
            bottomOffset={s(120)}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={contentStyle}
          >
            <Appear index={0}>
              <CreditCardInput
                values={values}
                errors={errors}
                touched={touched}
                onChangeField={(field, value) =>
                  void setFieldValue(field, value)
                }
                handleBlur={handleBlur}
                onSubmit={() => void submitForm()}
              />
            </Appear>
            <Appear index={1}>
              <Card style={styles.summary}>
                <KeyValue label="To‘lov summasi" value={formatPrice(price)} />
                <KeyValue label="Komissiya" value={formatPrice(0)} />
                <View
                  style={[styles.divider, { backgroundColor: palette.divider }]}
                />
                <KeyValue
                  label="Jami"
                  value={formatPrice(price)}
                  color={palette.primary}
                  emphasized
                />
              </Card>
            </Appear>
            <AppText size={13.5} color="muted" align="center">
              Karta ma’lumotlari xavfsiz ulanish orqali yuboriladi
            </AppText>
          </KeyboardAwareScrollView>
        </Screen>
      )}
    </Formik>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: s(34), paddingTop: s(4), paddingBottom: s(6) },
  footer: { gap: s(8) },
  summary: { gap: s(10) },
  divider: { height: 1 },
});
