import React, { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Toast from "react-native-toast-message";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Button from "@/src/components/ui/Button";
import Floating from "@/src/components/ui/Floating";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { s } from "@/src/theme";
import { usePurchase } from "../../context/PurchaseContext";
import { usePurchaseById } from "../../hooks/usePurchases";
import { useStartPurchase } from "../../hooks/useStartPurchase";
import { getTierLook } from "../../utils/tierLook";
import PeriodOption, { formatPrice } from "./components/PeriodOption";

export default function PurchasePriceScreen({
  navigation,
  route,
}: {
  navigation: any;
  route: any;
}) {
  const { planId } = route.params;
  const { data, isSuccess } = usePurchaseById(planId);
  const { selectedItem, setSelectedItem } = usePurchase();
  const { start, isPending } = useStartPurchase();
  const contentStyle = useSheetContentStyle(14);
  const look = getTierLook(data?.code);

  const handleContinue = () => {
    if (selectedItem) {
      start(selectedItem, () => navigation.navigate("Checkout"));
    } else {
      Toast.show({ type: "error", text1: "Bitta tarif tanlang!" });
    }
  };

  useEffect(() => {
    if (isSuccess && data) {
      setSelectedItem(data.plans[0] ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess, data]);

  const finalPrice = Math.round(selectedItem?.price || 0);

  return (
    <Screen
      title="Tarifni tanlang"
      hero={
        <View style={styles.hero}>
          <Appear style={styles.texts}>
            <AppText size={31} weight="bold" color="white" numberOfLines={1}>
              {data?.name ?? ""}
            </AppText>
            {data?.description ? (
              <AppText
                size={14.5}
                weight="semibold"
                color="white"
                numberOfLines={3}
              >
                {data.description}
              </AppText>
            ) : null}
          </Appear>
          {data ? (
            <Appear kind="pop" delay={100} style={styles.art}>
              <Floating>
                <Art name={look.art} size={138} />
              </Floating>
            </Appear>
          ) : null}
        </View>
      }
      footer={
        <Button
          title={`To‘lovga o‘tish, ${formatPrice(finalPrice)}`}
          icon="card"
          onPress={handleContinue}
          loading={isPending}
          disabled={isPending || !selectedItem}
        />
      }
    >
      {!data ? (
        <ListSkeleton rows={3} rowHeight={104} />
      ) : (
        <ScrollView
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
        >
          {data.plans.map((option, index) => (
            <Appear key={option.id} index={index}>
              <PeriodOption
                option={option}
                selected={selectedItem?.periodCode === option.periodCode}
                onSelect={setSelectedItem}
              />
            </Appear>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { height: s(116) },
  texts: {
    position: "absolute",
    left: s(24),
    top: s(12),
    right: s(170),
    gap: s(3),
  },
  art: { position: "absolute", right: s(16), top: -s(18) },
});
