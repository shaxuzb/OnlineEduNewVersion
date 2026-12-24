import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useMemo, useState } from "react";
import { StyleSheet } from "react-native";
import { alertService } from "@/src/components/alert/alertService";
import EmptyState from "@/src/components/feedback/EmptyState";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, ScreenScroll } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { getTierLook, SegmentedTabs } from "@/src/modules/purchases";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { s, usePalette } from "@/src/theme";
import { formatPrice } from "@/src/utils";
import {
  useAdminPlans,
  useAdminSubscriptions,
  useGrantPlan,
} from "../../hooks/useAdminUser";
import { formatPeriod, splitSubscriptions } from "../../utils/adminFormat";
import { groupPlansByTier } from "../../utils/groupPlans";

type Props = NativeStackScreenProps<RootStackParamList, "AdminGrantPlan">;

/** Gives a student a plan from today, without a payment. */
export default function AdminGrantPlanScreen({ navigation, route }: Props) {
  const { userId, userName } = route.params;
  const palette = usePalette();
  const plans = useAdminPlans();
  const subscriptions = useAdminSubscriptions(userId);
  const grant = useGrantPlan(userId);
  const [tierIndex, setTierIndex] = useState(0);
  const [planId, setPlanId] = useState<number | null>(null);

  const tiers = useMemo(() => groupPlansByTier(plans.data ?? []), [plans.data]);
  const tier = tiers[tierIndex] ?? tiers[0];
  const plan = tier?.plans.find((item) => item.id === planId);
  const { current } = splitSubscriptions(subscriptions.data ?? []);

  const confirm = () => {
    if (!plan) return;
    const period = formatPeriod(
      plan.periodDurationValue,
      plan.periodDurationUnit,
    );
    const offer = `${userName}ga bugundan boshlab ${plan.tier} tarifi (${period}) to‘lovsiz beriladi.`;
    alertService.open({
      type: "warning",
      art: "crown",
      title: "Tarif berish",
      description: current
        ? `${offer} Hozirgi ${current.tier} tarifi almashtiriladi.`
        : offer,
      okText: "Berish",
      onOk: {
        work: () => grant.mutateAsync(plan.id),
        done: () => navigation.goBack(),
      },
    });
  };

  return (
    <Screen
      title="Tarif berish"
      subtitle={userName}
      footer={
        tier ? (
          <Button
            title="Tarifni berish"
            icon="check"
            disabled={!plan}
            loading={grant.isPending}
            onPress={confirm}
          />
        ) : undefined
      }
    >
      {plans.isLoading ? (
        <ListSkeleton rows={5} />
      ) : plans.isError ? (
        <ErrorData refetch={plans.refetch} />
      ) : !tier ? (
        <EmptyState
          art="crown"
          title="Tarif topilmadi"
          description="Tariflar admin panelda hali yaratilmagan."
        />
      ) : (
        <ScreenScroll>
          <SegmentedTabs
            items={tiers.map(({ code, name }) => {
              const { tone, ink } = getTierLook(code);
              const { gradient, glow } =
                tone === "amber"
                  ? palette.buttons.premium
                  : palette.tones[tone];
              return { key: code, label: name, colors: gradient, glow, ink };
            })}
            selectedIndex={tierIndex}
            onSelect={(index) => {
              setTierIndex(index);
              setPlanId(null);
            }}
          />
          {tier.plans.map((item) => {
            const period = formatPeriod(
              item.periodDurationValue,
              item.periodDurationUnit,
            );
            return (
              <Card
                key={item.id}
                selected={item.id === planId}
                accessibilityLabel={`${item.tier}, ${period}`}
                onPress={() => setPlanId(item.id)}
                style={styles.plan}
              >
                <AppText size={17} weight="bold">
                  {period}
                </AppText>
                <AppText weight="semibold" color="muted">
                  {`${formatPrice(item.price)} so‘m`}
                </AppText>
              </Card>
            );
          })}
        </ScreenScroll>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  plan: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: s(18),
    paddingVertical: s(16),
  },
});
