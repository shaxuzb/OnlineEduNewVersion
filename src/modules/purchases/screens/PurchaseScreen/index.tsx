import React, { useCallback, useEffect } from "react";
import {
  InteractionManager,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { s, usePalette } from "@/src/theme";
import { SubscriptionPlan, SubscriptionPlanOption } from "@/src/types";
import { usePurchase } from "../../context/PurchaseContext";
import { usePurchases } from "../../hooks/usePurchases";
import { useStartPurchase } from "../../hooks/useStartPurchase";
import { PlanCard } from "./components/PlanCard";

function PurchaseScreen({ navigation }: { navigation: any }) {
  const palette = usePalette();
  const contentStyle = useSheetContentStyle(14);
  const { setSelectedItem } = usePurchase();
  const { start, isPending } = useStartPurchase();
  const { data, isLoading, isFetching, refetch } = usePurchases();

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(refetch);
    return () => task.cancel();
  }, [refetch]);

  const onPressPlan = useCallback(
    (item: SubscriptionPlanOption) => {
      start(item, () => {
        setSelectedItem(item);
        navigation.navigate("Checkout");
      });
    },
    [navigation, setSelectedItem, start],
  );

  // A one-period tier goes straight to checkout; others choose a period first.
  const onSelectPrice = useCallback(
    (item: SubscriptionPlan) => {
      if (item.code === "TESTPREMIUM") {
        onPressPlan(item.plans[0]);
      } else {
        navigation.navigate("PurchasePrice", { planId: item.id });
      }
    },
    [navigation, onPressPlan],
  );

  return (
    <Screen
      title="Obuna rejalari"
      hero={
        <View style={styles.hero}>
          <AppText size={15.5} weight="semibold" color="white" align="center">
            O‘zingizga mos rejani tanlang va hamma darslarni oching.
          </AppText>
        </View>
      }
    >
      {isLoading && !data ? (
        <ListSkeleton rows={3} rowHeight={190} />
      ) : (
        <ScrollView
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
        >
          {data?.map((plan, index) => (
            <Appear key={plan.id} index={index}>
              <PlanCard
                itemPlan={plan}
                isPending={isPending}
                onSelect={onSelectPrice}
              />
            </Appear>
          ))}
          <AppText size={13.5} color="muted" align="center" style={styles.note}>
            Obuna istalgan vaqtda bekor qilinadi. To‘lovdan so‘ng barcha
            imkoniyatlar darhol ochiladi.
          </AppText>
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: s(40), paddingBottom: s(4) },
  note: { marginTop: s(4), marginHorizontal: s(12) },
});

export default PurchaseScreen;
