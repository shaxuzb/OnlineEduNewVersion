import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import KeyValue from "@/src/components/ui/KeyValue";
import { formatDay } from "@/src/modules/purchases";
import { s } from "@/src/theme";
import { formatPrice } from "@/src/utils";
import type { AdminSubscription } from "../types";
import { formatPeriod, getDaysLeft, getStatusTone } from "../utils/adminFormat";

/** One subscription of a student: plan, dates, price and state. */
const SubscriptionCard = ({ item }: { item: AdminSubscription }) => (
  <Card style={styles.card}>
    <View style={styles.head}>
      <AppText size={17} weight="bold" color="heading" style={styles.title}>
        {`${item.tier} · ${formatPeriod(item.periodDurationValue, item.periodDurationUnit)}`}
      </AppText>
      <Chip
        label={item.isActiveNow ? "Faol" : item.status}
        tone={item.isActiveNow ? "green" : getStatusTone(item.statusId)}
      />
    </View>
    <KeyValue
      label="Muddati"
      value={`${formatDay(item.startAt)} – ${formatDay(item.endAt)}`}
    />
    {item.isActiveNow ? (
      <KeyValue label="Qoldi" value={`${getDaysLeft(item.endAt)} kun`} />
    ) : null}
    <KeyValue label="Narxi" value={`${formatPrice(item.planPrice)} so‘m`} />
  </Card>
);

const styles = StyleSheet.create({
  card: { gap: s(8), paddingHorizontal: s(16) },
  head: { flexDirection: "row", alignItems: "center", gap: s(10) },
  title: { flex: 1 },
});

export default memo(SubscriptionCard);
