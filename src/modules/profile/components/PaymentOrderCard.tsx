import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Tile from "@/src/components/ui/Tile";
import { s, ToneKey } from "@/src/theme";
import { OrderItem } from "@/src/types";
import { formatDateTime, numberSpacing } from "@/src/utils";

const statusTone = (status: string): ToneKey =>
  status === "Kutilmoqda" ? "amber" : status === "To‘langan" ? "green" : "red";

/** One payment: what was bought, when, the sum and its status. */
function PaymentOrderCard({ order }: { order: OrderItem }) {
  const tone = statusTone(order.status);

  return (
    <Card style={styles.card}>
      <Tile tone={tone === "red" ? "red" : "blue"} icon="card" size={46} />
      <View style={styles.texts}>
        <AppText size={16} weight="bold" numberOfLines={1}>
          {order.scopeType}
        </AppText>
        <AppText size={13} color="muted">
          {formatDateTime(order.createdAt)}
        </AppText>
      </View>
      <View style={styles.side}>
        <AppText size={15.5} weight="bold" numberOfLines={1}>
          {`${numberSpacing(order.price)} ${order.currency}`}
        </AppText>
        <Chip label={order.status} tone={tone} style={styles.chip} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(13),
    paddingVertical: s(12),
    paddingLeft: s(12),
    paddingRight: s(16),
  },
  texts: { flex: 1, gap: s(2) },
  side: { alignItems: "flex-end", gap: s(4) },
  chip: { alignSelf: "flex-end" },
});

export default memo(PaymentOrderCard);
