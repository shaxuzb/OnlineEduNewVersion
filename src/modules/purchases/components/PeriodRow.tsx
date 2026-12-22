import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import AppText from "@/src/components/ui/AppText";
import Chip from "@/src/components/ui/Chip";
import { s, shadow, usePalette } from "@/src/theme";
import { SubscriptionPlanOption } from "@/src/types";
import { Periods } from "../constants/periods";

const formatPrice = (price?: number) => price?.toLocaleString("uz-UZ") ?? "0";

const monthly = (option: SubscriptionPlanOption) =>
  Math.round(
    option.price /
      (option.periodDurationUnit === "YEAR" ? 12 : option.periodDurationValue),
  );

type PeriodRowProps = {
  option: SubscriptionPlanOption;
  selected: boolean;
  onPress: () => void;
};

/** A period of the chosen tier; the chosen one glows amber. */
const PeriodRow = ({ option, selected, onPress }: PeriodRowProps) => {
  const palette = usePalette();
  const amber = palette.tones.amber;
  const label =
    (Periods as Record<string, { value: string }>)[option.periodCode]?.value ??
    option.periodCode;
  const note =
    option.periodCode === "P3D"
      ? `${formatPrice(option.price)} so‘m`
      : `oyiga ${formatPrice(monthly(option))} so‘m`;

  // The chosen row is always light amber, so its text stays dark in both themes.
  const ink = selected ? "#3B2A06" : undefined;
  const inkMuted = selected ? "#7A5A1C" : "muted";

  const body = (
    <>
      <View style={styles.texts}>
        <View style={styles.title}>
          <AppText size={16.5} weight="bold" color={ink}>
            {label}
          </AppText>
          {option.annualDiscountPercent > 0 ? (
            <Chip label={`−${option.annualDiscountPercent}%`} tone="green" />
          ) : null}
        </View>
        <AppText size={13.5} color={inkMuted}>
          {note}
        </AppText>
      </View>
      <AppText size={17} weight="bold" color={ink ?? "heading"}>
        {`${formatPrice(option.price)} so‘m`}
      </AppText>
    </>
  );

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${label}, ${formatPrice(option.price)} so‘m`}
      onPress={onPress}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {selected ? (
        <LinearGradient
          colors={["#FFF8E6", "#FFEDC2"]}
          style={[
            styles.row,
            {
              borderColor: amber.solid,
              boxShadow: `0px 10px 20px 0px ${amber.glow}`,
            },
          ]}
        >
          {body}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.row,
            {
              borderColor: "transparent",
              backgroundColor: palette.card,
              boxShadow: shadow(palette.shadow, 8, 18),
            },
          ]}
        >
          {body}
        </View>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: s(64),
    borderRadius: s(22),
    borderWidth: 2.5,
    paddingHorizontal: s(18),
    paddingVertical: s(8),
    flexDirection: "row",
    alignItems: "center",
    gap: s(9),
  },
  texts: { flex: 1, gap: s(1) },
  title: { flexDirection: "row", alignItems: "center", gap: s(8) },
  pressed: { transform: [{ scale: 0.98 }] },
});

export default memo(PeriodRow);
