import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Icon from "@/src/components/ui/Icon";
import { s, usePalette } from "@/src/theme";
import { GridCell, NumberGrid } from "@/src/components/results";

type QuestionGridCardProps = {
  title: string;
  count: string;
  cells: GridCell[];
  onSelect: (key: GridCell["key"]) => void;
  /** Sub-test arrows, when the test has more than one. */
  onPrev?: () => void;
  onNext?: () => void;
};

const Arrow = ({
  icon,
  label,
  onPress,
}: {
  icon: "chevronLeft" | "chevronRight";
  label: string;
  onPress?: () => void;
}) => {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      disabled={!onPress}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.arrow,
        { backgroundColor: palette.inset },
        !onPress && styles.off,
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} size={16} color={palette.primary} strokeWidth={2.6} />
    </Pressable>
  );
};

/** Every question of a sub-test, colored by result; tap one to open it. */
const QuestionGridCard = ({
  title,
  count,
  cells,
  onSelect,
  onPrev,
  onNext,
}: QuestionGridCardProps) => {
  const hasArrows = onPrev !== undefined || onNext !== undefined;
  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.title}>
          {hasArrows ? (
            <Arrow icon="chevronLeft" label="Oldingi test" onPress={onPrev} />
          ) : null}
          <AppText size={16} weight="bold" color="heading">
            {title}
          </AppText>
          {hasArrows ? (
            <Arrow icon="chevronRight" label="Keyingi test" onPress={onNext} />
          ) : null}
        </View>
        <AppText size={14} weight="semibold" color="muted">
          {count}
        </AppText>
      </View>
      <NumberGrid cells={cells} onPress={onSelect} />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { padding: s(14), gap: s(11) },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { flexDirection: "row", alignItems: "center", gap: s(8) },
  arrow: {
    width: s(28),
    height: s(28),
    borderRadius: s(10),
    alignItems: "center",
    justifyContent: "center",
  },
  off: { opacity: 0.35 },
  pressed: { opacity: 0.6 },
});

export default memo(QuestionGridCard);
