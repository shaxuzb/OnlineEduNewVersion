import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Icon, { IconName } from "@/src/components/ui/Icon";
import { s } from "@/src/theme";
import { liteShadow } from "@/src/utils/devicePerformance";

const BLUE = "#1F5CF5";

type HeaderPillProps = {
  label: string;
  icon?: IconName;
  accessibilityLabel?: string;
};

/** White pill on the right of the header: time left, a score or a level. */
const HeaderPill = ({ label, icon, accessibilityLabel }: HeaderPillProps) => (
  <View
    accessible
    accessibilityLabel={accessibilityLabel ?? label}
    style={[styles.pill, icon ? styles.withIcon : null]}
  >
    {icon ? (
      <Icon name={icon} size={18} color={BLUE} strokeWidth={2.4} />
    ) : null}
    <AppText
      size={14.5}
      weight="bold"
      color={BLUE}
      numberOfLines={1}
      style={styles.label}
    >
      {label}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  pill: {
    height: s(38),
    minWidth: s(38),
    borderRadius: s(19),
    paddingHorizontal: s(12),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: s(6),
    backgroundColor: "#FFFFFF",
    boxShadow: liteShadow("0px 6px 14px 0px rgba(8, 32, 140, 0.25)"),
  },
  withIcon: { paddingLeft: s(9) },
  label: { fontVariant: ["tabular-nums"] },
});

export default memo(HeaderPill);
