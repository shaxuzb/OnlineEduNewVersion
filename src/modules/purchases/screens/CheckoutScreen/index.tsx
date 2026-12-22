import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import Toast from "react-native-toast-message";
import Payme from "@/src/assets/icons/payments/payme.svg";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import KeyValue from "@/src/components/ui/KeyValue";
import Tile from "@/src/components/ui/Tile";
import { PurchaseStackParamList } from "@/src/navigation/purchaseTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { formatPrice as groupDigits } from "@/src/utils";
import { s, usePalette } from "@/src/theme";
import PayOption from "../../components/PayOption";
import SecureNote from "../../components/SecureNote";
import { Periods } from "../../constants/periods";
import { usePurchase } from "../../context/PurchaseContext";

type PaymentCode = "PAYME_SUBSCRIBE" | "PAYME_MERCHANT";

/**
 * Card payment (Payme subscription with card input in the app) is turned off
 * for now: only the Payme app is offered. Set to `true` to bring it back.
 */
const CARD_PAYMENT_ENABLED = false;
const DEFAULT_PAYMENT: PaymentCode = CARD_PAYMENT_ENABLED
  ? "PAYME_SUBSCRIBE"
  : "PAYME_MERCHANT";

type Props = NativeStackScreenProps<PurchaseStackParamList, "Checkout">;

const formatPrice = (price: number) => `${groupDigits(price)} so‘m`;

export default function CheckoutScreen({ navigation }: Props) {
  const palette = usePalette();
  const contentStyle = useSheetContentStyle(13);
  const { selectedItem, submitPurchase } = usePurchase();
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentCode>(DEFAULT_PAYMENT);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetToCourses = () => {
    const rootNavigation =
      navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
    if (!rootNavigation) {
      console.warn("[Checkout] Root navigation is unavailable");
      return;
    }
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
  };

  const handlePaymentSelect = async (paymentCode: PaymentCode) => {
    if (!selectedItem) {
      Toast.show({
        type: "error",
        text1: "Obuna rejasi tanlanmagan",
        text2: "Qaytadan obuna rejasini tanlang",
      });
      return;
    }

    if (paymentCode === "PAYME_SUBSCRIBE" && CARD_PAYMENT_ENABLED) {
      navigation.navigate("CreditCardScreen", { paymentType: paymentCode });
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await submitPurchase({
        values: { planId: selectedItem.id, paymentType: paymentCode },
      });
      if (!data.paymentUrl?.trim()) {
        throw new Error("Missing merchant payment URL");
      }
      await Linking.openURL(data.paymentUrl);
      resetToCourses();
    } catch (error) {
      console.warn(
        "[Checkout] Purchase failed",
        error instanceof Error ? error.message : String(error),
      );
      Toast.show({ type: "error", text1: "Sotib olishda xatolik yuz berdi!" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tapping a way to pay picks it and goes on, as before.
  const choose = (code: PaymentCode) => {
    setSelectedPayment(code);
    void handlePaymentSelect(code);
  };

  const price = selectedItem?.price ?? 0;
  const period = selectedItem
    ? (Periods as Record<string, { value: string }>)[selectedItem.periodCode]
        ?.value
    : undefined;

  return (
    <Screen
      title="To‘lov"
      footer={
        <Button
          title={`Xavfsiz to‘lash, ${formatPrice(price)}`}
          icon="lock"
          loading={isSubmitting}
          disabled={isSubmitting}
          onPress={() => void handlePaymentSelect(selectedPayment)}
        />
      }
    >
      <ScrollView
        contentContainerStyle={contentStyle}
        showsVerticalScrollIndicator={false}
      >
        <Appear index={0}>
          <AppText
            accessibilityRole="header"
            size={19}
            weight="bold"
            color="heading"
            style={styles.h2}
          >
            To‘lov usuli
          </AppText>
        </Appear>
        {CARD_PAYMENT_ENABLED ? (
          <Appear index={1}>
            <PayOption
              icon={<Tile tone="blue" icon="card" size={50} radius={18} />}
              title="Bank kartasi"
              subtitle="Uzcard yoki Humo"
              selected={selectedPayment === "PAYME_SUBSCRIBE"}
              onPress={() => choose("PAYME_SUBSCRIBE")}
            />
          </Appear>
        ) : null}
        <Appear index={2}>
          <PayOption
            icon={
              <View style={[styles.payme, { backgroundColor: palette.inset }]}>
                <Payme width={s(40)} height={s(28)} />
              </View>
            }
            title="Payme"
            subtitle="Payme ilovasi orqali"
            selected={selectedPayment === "PAYME_MERCHANT"}
            onPress={() => choose("PAYME_MERCHANT")}
          />
        </Appear>

        <Appear index={3}>
          <AppText
            accessibilityRole="header"
            size={19}
            weight="bold"
            color="heading"
            style={[styles.h2, styles.gap]}
          >
            To‘lov tafsilotlari
          </AppText>
        </Appear>
        <Appear index={4}>
          <Card style={styles.summary}>
            {period ? <KeyValue label="Tarif" value={period} /> : null}
            <KeyValue label="Obuna narxi" value={formatPrice(price)} />
            {selectedItem?.annualDiscountPercent ? (
              <KeyValue
                label="Chegirma"
                value={`${selectedItem.annualDiscountPercent}%`}
                color={palette.success}
              />
            ) : null}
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

        <Appear index={5}>
          <SecureNote
            text={
              CARD_PAYMENT_ENABLED
                ? "Karta ma’lumotlari bank darajasida himoyalangan. To‘lov Payme orqali amalga oshiriladi."
                : "To‘lov Payme ilovasi orqali xavfsiz amalga oshiriladi."
            }
          />
        </Appear>
        <Appear index={6}>
          <AppText size={13.5} color="muted" style={styles.notes}>
            {
              "• Obunani istalgan vaqtda bekor qilishingiz mumkin\n• To‘lovdan so‘ng barcha imkoniyatlar darhol ochiladi\n• To‘lov ma’lumotlari maxfiy saqlanadi"
            }
          </AppText>
        </Appear>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h2: { marginHorizontal: s(4) },
  gap: { marginTop: s(8) },
  payme: {
    width: s(50),
    height: s(50),
    borderRadius: s(18),
    alignItems: "center",
    justifyContent: "center",
  },
  summary: { gap: s(11) },
  divider: { height: 1 },
  notes: { marginHorizontal: s(6), lineHeight: s(21) },
});
