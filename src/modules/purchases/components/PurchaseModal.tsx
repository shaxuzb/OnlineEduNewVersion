import { useNavigation } from "@react-navigation/native";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import { modalService } from "@/src/components/modals/modalService";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Floating from "@/src/components/ui/Floating";
import GlassButton from "@/src/components/ui/GlassButton";
import Icon from "@/src/components/ui/Icon";
import { useAuth } from "@/src/context/AuthContext";
import { s, usePalette } from "@/src/theme";
import { SubscriptionPlanOption } from "@/src/types";
import { formatPrice } from "@/src/utils";
import { usePurchase } from "../context/PurchaseContext";
import { usePurchases } from "../hooks/usePurchases";
import { useStartPurchase } from "../hooks/useStartPurchase";
import { getDefaultPlanIndex } from "../utils/defaultPlan";
import { formatDay, getTierLook } from "../utils/tierLook";
import PeriodRow from "./PeriodRow";
import SegmentedTabs from "./SegmentedTabs";

/** Full-screen offer opened by `modalService` wherever a premium feature is locked. */
export const PurchaseModal = () => {
  const palette = usePalette();
  const { plan } = useAuth();
  const navigation = useNavigation<any>();
  const contentStyle = useSheetContentStyle(12);
  const { start, isPending } = useStartPurchase();
  const { data } = usePurchases();
  const { selectedItem, setSelectedItem } = usePurchase();
  const plans = useMemo(() => data ?? [], [data]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const selectedPlan = plans[selectedIndex] ?? plans[0];

  const onClose = () => setVisible(false);

  const onPressPlan = (item: SubscriptionPlanOption) => {
    start(
      item,
      () => {
        navigation.navigate("PurchaseGroup", { screen: "PurchaseScreen" });
        setTimeout(() => {
          navigation.navigate("Checkout");
          setVisible(false);
          modalService.close();
        }, 100);
      },
      // A second dialog cannot open over this one on iOS, so it closes first.
      (showReason) => {
        setVisible(false);
        setTimeout(showReason, 350);
      },
    );
  };

  const handlePressBuy = () => {
    if (selectedItem) onPressPlan(selectedItem);
  };

  const selectPlan = useCallback(
    (index: number) => {
      setSelectedIndex(index);
      setSelectedItem(plans[index]?.plans[0] ?? null);
    },
    [plans, setSelectedItem],
  );

  // Every opening starts on Premium. A refresh of the plans while the offer is
  // open keeps the tier the user has chosen.
  const hasPreselectedRef = useRef(false);
  useEffect(() => {
    if (!visible) {
      hasPreselectedRef.current = false;
    } else if (!hasPreselectedRef.current && plans.length > 0) {
      hasPreselectedRef.current = true;
      selectPlan(getDefaultPlanIndex(plans));
    }
  }, [plans, selectPlan, visible]);

  useEffect(() => {
    modalService.subscribe(setVisible);
    return () => modalService.unsubscribe();
  }, []);

  if (!visible) return null;

  const look = getTierLook(selectedPlan?.code);
  const isSoon = selectedPlan?.stateId === 2;
  const isActive = Boolean(plan && plan.plan?.tierCode === selectedPlan?.code);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Screen
        title="Obunalar"
        back="none"
        right={
          <GlassButton
            icon="close"
            iconSize={20}
            accessibilityLabel="Yopish"
            onPress={onClose}
          />
        }
        hero={
          <View style={styles.hero}>
            <Ball tone="blue" size={s(16)} style={styles.ballA} />
            <Ball tone="violet" size={s(20)} style={styles.ballB} />
            <Appear key={look.art} kind="pop">
              <Floating>
                <Art name={look.art} size={170} />
              </Floating>
            </Appear>
          </View>
        }
        footer={
          <Button
            title={
              isSoon
                ? "Tez kunda"
                : `Sotib olish, ${formatPrice(selectedItem?.price)} so‘m`
            }
            variant={isSoon ? "secondary" : "premium"}
            icon={isSoon ? "lock" : undefined}
            onPress={handlePressBuy}
            loading={isPending}
            disabled={isPending || isSoon}
          />
        }
      >
        <ScrollView
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
        >
          <SegmentedTabs
            items={plans.map((item) => {
              const { tone, ink } = getTierLook(item.code);
              // The dark theme's amber is too deep for the dark text on it.
              const { gradient, glow } =
                tone === "amber"
                  ? palette.buttons.premium
                  : palette.tones[tone];
              return {
                key: item.id,
                label: item.name,
                colors: gradient,
                glow,
                ink,
              };
            })}
            selectedIndex={selectedIndex}
            onSelect={selectPlan}
          />

          {isActive ? (
            <Chip
              label={`Faol · ${formatDay(plan?.endAt)} gacha amal qiladi`}
              tone="green"
              style={styles.active}
            />
          ) : null}

          {selectedPlan?.plans.map((period, index) => (
            <Appear key={period.id} index={index}>
              <PeriodRow
                option={period}
                selected={selectedItem?.id === period.id}
                onPress={() => setSelectedItem(period)}
              />
            </Appear>
          ))}

          {selectedPlan ? (
            <Card style={styles.features}>
              {selectedPlan.features.map((feature) => (
                <View key={feature.id} style={styles.feature}>
                  <View
                    style={[
                      styles.tick,
                      { backgroundColor: palette.tones.green.solid },
                    ]}
                  >
                    <Icon
                      name="check"
                      size={14}
                      strokeWidth={3.4}
                      color="#FFFFFF"
                    />
                  </View>
                  <AppText
                    size={15.5}
                    weight="semibold"
                    style={styles.featureText}
                  >
                    {feature.description}
                  </AppText>
                </View>
              ))}
            </Card>
          ) : null}

          {selectedPlan?.code === "TESTPREMIUM" ? (
            <Card style={styles.note}>
              <AppText size={14.5} weight="bold">
                Test Premium 1 yil davomida ishlaydi.
              </AppText>
              <AppText size={14.5} color="muted">
                {"Ushbu imkoniyat doirasida faqat "}
                <AppText size={14.5} weight="bold">
                  Algebra
                </AppText>
                {" bo‘limining birinchi "}
                <AppText size={14.5} weight="bold">
                  5 ta mavzusi
                </AppText>
                {
                  " ochiq bo‘ladi. Premiumdagi barcha imkoniyatlarni aynan shu mavzularda sinab ko‘rish mumkin."
                }
              </AppText>
            </Card>
          ) : null}
        </ScrollView>
      </Screen>
    </Modal>
  );
};

const styles = StyleSheet.create({
  hero: { height: s(160), alignItems: "center" },
  ballA: { position: "absolute", left: s(52), top: s(40) },
  ballB: { position: "absolute", right: s(48), top: s(28) },
  active: { alignSelf: "center" },
  features: { gap: s(9), paddingVertical: s(14), paddingHorizontal: s(18) },
  feature: { flexDirection: "row", alignItems: "center", gap: s(10) },
  tick: {
    width: s(23),
    height: s(23),
    borderRadius: s(12),
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { flex: 1 },
  note: { gap: s(8) },
});
