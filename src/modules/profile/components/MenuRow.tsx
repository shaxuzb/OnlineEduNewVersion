import React, { memo, ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Icon, { IconName } from "@/src/components/ui/Icon";
import Tile from "@/src/components/ui/Tile";
import { s, ToneKey, usePalette } from "@/src/theme";

type MenuRowProps = {
  icon: IconName;
  tone: ToneKey;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  /** Shown in place of the arrow, such as a switch. */
  right?: ReactNode;
  divider?: boolean;
};

/** Row of a grouped menu card: colored icon, title and an arrow. */
const MenuRow = ({
  icon,
  tone,
  title,
  subtitle,
  onPress,
  right,
  divider = false,
}: MenuRowProps) => {
  const palette = usePalette();

  return (
    <>
      {divider ? (
        <View style={[styles.divider, { backgroundColor: palette.divider }]} />
      ) : null}
      <Pressable
        accessibilityRole={onPress ? "button" : undefined}
        disabled={!onPress}
        onPress={onPress}
        android_ripple={{ color: palette.selected }}
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: palette.selected },
        ]}
      >
        <Tile tone={tone} icon={icon} size={42} radius={15} />
        <View style={styles.texts}>
          <AppText size={16.5} weight="semibold" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText size={13.5} color="muted" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        {right ?? (
          <Icon
            name="chevronRight"
            size={18}
            strokeWidth={2.4}
            color={palette.muted}
          />
        )}
      </Pressable>
    </>
  );
};

const styles = StyleSheet.create({
  row: {
    minHeight: s(66),
    flexDirection: "row",
    alignItems: "center",
    gap: s(14),
    paddingHorizontal: s(14),
    paddingVertical: s(8),
  },
  texts: { flex: 1, gap: s(1) },
  divider: { height: 1, marginLeft: s(70), marginRight: s(14) },
});

export default memo(MenuRow);
