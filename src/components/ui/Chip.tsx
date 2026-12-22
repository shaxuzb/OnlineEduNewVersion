import React, { memo } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { s, ToneKey, usePalette } from "@/src/theme";
import AppText from "./AppText";

type ChipProps = {
  label: string;
  tone: ToneKey;
  style?: StyleProp<ViewStyle>;
};

const Chip = ({ label, tone, style }: ChipProps) => {
  const colors = usePalette().tones[tone];
  return (
    <View
      style={[
        {
          alignSelf: "flex-start",
          borderRadius: s(12),
          paddingHorizontal: s(10),
          paddingVertical: s(4),
          backgroundColor: colors.soft,
        },
        style,
      ]}
    >
      <AppText size={13} weight="bold" color={colors.onSoft} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
};

export default memo(Chip);
