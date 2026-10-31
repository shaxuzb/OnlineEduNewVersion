import React, { memo } from "react";
import { StyleSheet, Text } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SubjectBadge } from "../constants/subjectAppearance";

type SubjectSymbolProps = {
  badge: SubjectBadge;
  /** Size of the square the symbol is drawn into. */
  size: number;
  color: string;
};

/** The subject's mark (Σ, compass, A+, DTM…) sized to fill a square. */
const SubjectSymbol = ({ badge, size, color }: SubjectSymbolProps) => {
  if (badge.kind === "icon") {
    return (
      <MaterialCommunityIcons
        name={badge.name}
        size={size * 0.66}
        color={color}
      />
    );
  }

  const scale =
    badge.value.length > 2 ? 0.26 : badge.value.length > 1 ? 0.4 : 0.5;

  return (
    <Text
      style={[styles.text, { color, fontSize: size * scale }]}
      numberOfLines={1}
      allowFontScaling={false}
    >
      {badge.value}
    </Text>
  );
};

const styles = StyleSheet.create({
  text: {
    fontWeight: "900",
    includeFontPadding: false,
    textAlign: "center",
  },
});

export default memo(SubjectSymbol);
