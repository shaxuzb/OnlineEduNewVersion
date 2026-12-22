import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import { gloss, s } from "@/src/theme";

const COLORS = ["#8D83FB", "#4A6BF7", "#1F5CF5"];
const CHIP = ["#FFE08A", "#F7A92E"];

/** Groups of four, dots where nothing is typed yet. */
const maskNumber = (number: string) => {
  const digits = number.replace(/\D/g, "").padEnd(16, "•").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1  ").trim();
};

/** Bank card that fills in as the number and expiry are typed. */
const CardPreview = ({
  number,
  expire,
}: {
  number: string;
  expire: string;
}) => (
  <LinearGradient
    colors={COLORS}
    locations={[0, 0.55, 1]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={styles.card}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    <View style={styles.glow} />
    <LinearGradient colors={CHIP} style={styles.chip} />
    <Art name="logo" size={92} height={20} style={styles.logo} />
    <AppText
      size={22}
      weight="bold"
      color="white"
      numberOfLines={1}
      style={styles.number}
    >
      {maskNumber(number)}
    </AppText>
    <View style={styles.bottom}>
      <AppText size={13.5} weight="semibold" color="white">
        KARTA EGASI
      </AppText>
      <AppText size={14.5} weight="semibold" color="white">
        {expire || "OO/YY"}
      </AppText>
    </View>
  </LinearGradient>
);

const styles = StyleSheet.create({
  card: {
    height: s(192),
    borderRadius: s(26),
    overflow: "hidden",
    padding: s(22),
    justifyContent: "space-between",
    boxShadow: `0px 22px 40px 0px rgba(20, 50, 170, 0.38), ${gloss(0.6)}`,
  },
  glow: {
    position: "absolute",
    right: -s(50),
    top: -s(60),
    width: s(210),
    height: s(210),
    borderRadius: s(105),
    backgroundColor: "rgba(255, 255, 255, 0.11)",
  },
  chip: {
    width: s(44),
    height: s(34),
    borderRadius: s(10),
    boxShadow: "0px 4px 8px 0px rgba(10, 20, 90, 0.25)",
  },
  logo: { position: "absolute", right: s(20), top: s(28) },
  number: { letterSpacing: 1 },
  bottom: { flexDirection: "row", justifyContent: "space-between" },
});

export default memo(CardPreview);
