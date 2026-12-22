import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Icon from "@/src/components/ui/Icon";
import { s, usePalette } from "@/src/theme";
import { formatPrice as groupDigits } from "@/src/utils";
import { SubscriptionPlanOption } from "@/src/types";
import { Periods } from "../../../constants/periods";

export const formatPrice = (price: number) => `${groupDigits(price)} so‘m`;

const monthlyPrice = (option: SubscriptionPlanOption) =>
  +(
    option.price /
    (option.periodDurationUnit === "YEAR" ? 12 : option.periodDurationValue)
  ).toFixed(2);

const savings = (option: SubscriptionPlanOption) =>
  option.annualDiscountPercent === 0
    ? 0
    : (option.price * option.annualDiscountPercent) / 100;

type PeriodOptionProps = {
  option: SubscriptionPlanOption;
  selected: boolean;
  onSelect: (option: SubscriptionPlanOption) => void;
};

/** One period of a tier: total, price per month and what it saves. */
const PeriodOption = ({ option, selected, onSelect }: PeriodOptionProps) => {
  const palette = usePalette();
  const label =
    (Periods as Record<string, { value: string }>)[option.periodCode]?.value ??
    option.periodCode;
  const saved = savings(option);

  return (
    <Card
      selected={selected}
      onPress={() => onSelect(option)}
      accessibilityLabel={`${label}, ${formatPrice(option.price)}`}
      style={styles.card}
    >
      <View style={styles.row}>
        <View style={styles.title}>
          <AppText size={19} weight="bold" color="heading">
            {label}
          </AppText>
          {option.periodCode === "P1Y" ? (
            <Chip label="Eng foydali" tone="amber" />
          ) : null}
        </View>
        {selected ? (
          <LinearGradient
            colors={palette.buttons.primary.gradient}
            style={styles.check}
          >
            <Icon name="check" size={17} strokeWidth={3.2} color="#FFFFFF" />
          </LinearGradient>
        ) : option.annualDiscountPercent > 0 ? (
          <Chip label={`−${option.annualDiscountPercent}%`} tone="green" />
        ) : null}
      </View>
      <View style={[styles.row, styles.prices]}>
        <AppText size={25} weight="bold">
          {formatPrice(option.price)}
        </AppText>
        {/* A few trial days have no price per month. */}
        {option.periodCode === "P3D" ? null : (
          <AppText size={14.5} weight="semibold" color="muted">
            {`oyiga ${formatPrice(monthlyPrice(option))}`}
          </AppText>
        )}
      </View>
      {saved > 0 ? (
        <AppText
          size={14}
          weight="semibold"
          color={palette.success}
          style={styles.saved}
        >
          {`${formatPrice(saved)} tejaysiz`}
        </AppText>
      ) : null}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { paddingVertical: s(15), paddingHorizontal: s(18) },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: s(8),
  },
  title: { flexDirection: "row", alignItems: "center", gap: s(8) },
  check: {
    width: s(28),
    height: s(28),
    borderRadius: s(14),
    alignItems: "center",
    justifyContent: "center",
  },
  prices: { alignItems: "flex-end", marginTop: s(5) },
  saved: { marginTop: s(3) },
});

export default memo(PeriodOption);
