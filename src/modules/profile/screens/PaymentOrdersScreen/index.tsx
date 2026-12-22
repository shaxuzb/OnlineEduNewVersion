import React, { useCallback, useMemo } from "react";
import { FlatList, ListRenderItemInfo, StyleSheet, View } from "react-native";
import EmptyState from "@/src/components/feedback/EmptyState";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Floating from "@/src/components/ui/Floating";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { useAuth } from "@/src/context/AuthContext";
import { s } from "@/src/theme";
import { OrderItem } from "@/src/types";
import PaymentOrderCard from "../../components/PaymentOrderCard";
import { useOrders } from "../../hooks/useOrders";

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return [date.getDate(), date.getMonth() + 1]
    .map((part) => String(part).padStart(2, "0"))
    .concat(String(date.getFullYear()))
    .join(".");
};

const PaymentOrders = () => {
  const { plan } = useAuth();
  const { data, isLoading, isError, refetch } = useOrders();
  const contentStyle = useSheetContentStyle(12);
  const orders = useMemo(() => data?.results ?? [], [data]);

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<OrderItem>) => (
      <Appear index={index}>
        <PaymentOrderCard order={item} />
      </Appear>
    ),
    [],
  );

  return (
    <Screen
      title="Mening to‘lovlarim"
      hero={
        <View style={styles.hero}>
          <Appear style={styles.plan}>
            <AppText size={14.5} weight="semibold" color="white">
              {plan ? "Faol obuna" : "Obuna"}
            </AppText>
            <AppText size={28} weight="bold" color="white" numberOfLines={1}>
              {plan?.plan.tier ?? "Faol emas"}
            </AppText>
            {plan ? (
              <AppText size={14.5} weight="semibold" color="white">
                {`${formatDate(plan.endAt)} gacha`}
              </AppText>
            ) : null}
          </Appear>
          <Appear kind="pop" delay={100} style={styles.art}>
            <Floating>
              <Art name="card" size={150} />
            </Floating>
          </Appear>
        </View>
      }
    >
      {isLoading ? (
        <ListSkeleton rows={5} rowHeight={74} />
      ) : isError ? (
        <ErrorData refetch={refetch} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          ListHeaderComponent={
            orders.length > 0 ? (
              <AppText
                accessibilityRole="header"
                size={19}
                weight="bold"
                color="heading"
                style={styles.title}
              >
                To‘lovlar tarixi
              </AppText>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              art="card"
              title="To‘lovlar yo‘q"
              description="Obuna sotib olganingizda to‘lovlar shu yerda ko‘rinadi."
            />
          }
        />
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { height: s(120) },
  plan: {
    position: "absolute",
    left: s(24),
    top: s(16),
    gap: s(2),
    maxWidth: "55%",
  },
  art: { position: "absolute", right: s(14), top: -s(16) },
  title: { marginHorizontal: s(4) },
});

export default PaymentOrders;
