import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import DotGrid from "@/src/components/ui/DotGrid";
import GradientSurface from "@/src/components/ui/GradientSurface";
import Icon from "@/src/components/ui/Icon";
import PressableScale from "@/src/components/ui/PressableScale";
import { useAuth } from "@/src/context/AuthContext";
import { gloss, s, usePalette } from "@/src/theme";
import { SubscriptionPlan } from "@/src/types";
import { numberSpacing } from "@/src/utils";
import { Periods } from "../../../constants/periods";
import { formatDay, getTierLook } from "../../../utils/tierLook";

type PlanCardProps = {
  itemPlan: SubscriptionPlan;
  isPending: boolean;
  onSelect: (plan: SubscriptionPlan) => void;
};

/** A subscription tier in its own colors: price, features and the way in. */
export const PlanCard = memo(function PlanCard({
  itemPlan,
  isPending,
  onSelect,
}: PlanCardProps) {
  const palette = usePalette();
  const { plan } = useAuth();
  const look = getTierLook(itemPlan.code);
  const tone = palette.tones[look.tone];
  const isSoon = itemPlan.stateId === 2;
  // An active tier opens too: 1, 3 or 12 more months can be added to it. The
  // server has the last word on each period.
  const canOpen = !isSoon && itemPlan.plans.length > 0;
  const isActive = plan?.plan?.tierCode === itemPlan.code;
  const first = itemPlan.plans[0];
  const period = first
    ? (Periods as Record<string, { value: string }>)[first.periodDurationUnit]
        ?.value
    : undefined;

  return (
    <PressableScale
      onPress={() => onSelect(itemPlan)}
      disabled={!canOpen || isPending}
      accessibilityRole="button"
      accessibilityLabel={`${itemPlan.name}, ${numberSpacing(first?.price)} so‘m`}
      accessibilityState={{ disabled: !canOpen || isPending, busy: isPending }}
    >
      <GradientSurface
        colors={tone.gradient}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        radius={s(26)}
        shadow={`0px 12px 24px 0px ${tone.glow}`}
        inset={gloss(0.5)}
        style={isSoon && styles.soon}
        contentStyle={styles.card}
      >
        <DotGrid style={styles.dots} />
        <Art name={look.art} size={128} style={styles.art} />

        <View style={styles.head}>
          <AppText size={20} weight="bold" color={look.ink}>
            {itemPlan.name}
          </AppText>
          {isSoon ? (
            <Badge label="Tez kunda" ink={look.ink} icon="lock" />
          ) : isActive ? (
            <Badge
              label={`Faol · ${formatDay(plan?.endAt)} gacha`}
              ink={look.ink}
              icon="check"
            />
          ) : null}
        </View>

        <AppText size={30} weight="bold" color={look.ink} style={styles.price}>
          {numberSpacing(first?.price)}
          <AppText size={15} weight="semibold" color={look.ink}>
            {period ? ` so‘m · ${period.toLowerCase()}` : " so‘m"}
          </AppText>
        </AppText>

        <View style={styles.features}>
          {itemPlan.features.map((feature) => (
            <View
              key={feature.id ?? feature.description}
              style={styles.feature}
            >
              <Icon name="check" size={17} strokeWidth={3.2} color={look.ink} />
              <AppText
                size={15}
                weight="semibold"
                color={look.ink}
                style={styles.featureText}
              >
                {feature.description}
              </AppText>
            </View>
          ))}
        </View>

        {canOpen ? (
          <View style={styles.action}>
            <AppText size={14.5} weight="bold" color={look.ink}>
              {isActive ? "Muddatni uzaytirish" : "Tanlash"}
            </AppText>
            <Icon
              name="chevronRight"
              size={16}
              strokeWidth={3}
              color={look.ink}
            />
          </View>
        ) : null}
      </GradientSurface>
    </PressableScale>
  );
});

const Badge = ({
  label,
  ink,
  icon,
}: {
  label: string;
  ink: string;
  icon: "lock" | "check";
}) => (
  <View style={styles.badge}>
    <Icon name={icon} size={13} strokeWidth={3} color={ink} />
    <AppText size={12.5} weight="bold" color={ink}>
      {label}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: s(26),
    overflow: "hidden",
    paddingVertical: s(18),
    paddingHorizontal: s(20),
  },
  soon: { opacity: 0.7 },
  dots: { position: "absolute", right: s(16), top: s(16) },
  art: { position: "absolute", right: s(6), bottom: 0 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    flexWrap: "wrap",
  },
  price: { marginTop: s(2), marginBottom: s(12) },
  features: { gap: s(6), paddingRight: s(110) },
  feature: { flexDirection: "row", alignItems: "center", gap: s(8) },
  featureText: { flexShrink: 1 },
  action: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: s(5),
    marginTop: s(14),
    paddingLeft: s(14),
    paddingRight: s(10),
    paddingVertical: s(8),
    borderRadius: s(18),
    backgroundColor: "rgba(255, 255, 255, 0.28)",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(4),
    paddingHorizontal: s(9),
    paddingVertical: s(3),
    borderRadius: s(12),
    backgroundColor: "rgba(255, 255, 255, 0.28)",
  },
});
