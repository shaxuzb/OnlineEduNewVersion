import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Icon from "@/src/components/ui/Icon";
import { GUTTER, s, shadow, usePalette } from "@/src/theme";

export type ChatSection = "tutor" | "teacher";

type ChatSwitchProps = {
  value: ChatSection;
  onChange: (section: ChatSection) => void;
};

const SECTIONS: { key: ChatSection; label: string }[] = [
  { key: "tutor", label: "AI Ustoz" },
  { key: "teacher", label: "Xabarlar" },
];

/** Switches between the AI tutor and the messages of the teacher. */
const ChatSwitch = ({ value, onChange }: ChatSwitchProps) => {
  const palette = usePalette();
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {SECTIONS.map(({ key, label }) => {
        const isActive = key === value;
        const color = isActive ? palette.heading : "#FFFFFF";
        return (
          <Pressable
            key={key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(key)}
            style={[
              styles.tab,
              isActive && {
                backgroundColor: palette.card,
                boxShadow: shadow("rgba(8, 32, 140, 0.25)", 5, 12),
              },
            ]}
          >
            {key === "tutor" ? (
              <Art name="badgeAi" size={28} />
            ) : (
              <Icon name="chat" size={19} color={color} />
            )}
            <AppText size={15} weight="bold" color={color}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    height: s(52),
    marginTop: s(10),
    marginHorizontal: GUTTER,
    padding: s(4),
    borderRadius: s(26),
    backgroundColor: "rgba(10, 42, 150, 0.38)",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: s(7),
    borderRadius: s(22),
  },
});

export default memo(ChatSwitch);
