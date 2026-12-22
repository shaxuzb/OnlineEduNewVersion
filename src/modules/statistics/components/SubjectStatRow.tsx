import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Card from "@/src/components/ui/Card";
import Icon from "@/src/components/ui/Icon";
import ProgressBar from "@/src/components/ui/ProgressBar";
import { s, SubjectLook, usePalette } from "@/src/theme";
import { liteShadow } from "@/src/utils/devicePerformance";

type SubjectStatRowProps = {
  look: SubjectLook;
  name: string;
  percent: number;
  correct: number;
  total: number;
  onPress: () => void;
};

/** One subject's result: badge, percent, bar and correct answers. */
const SubjectStatRow = ({
  look,
  name,
  percent,
  correct,
  total,
  onPress,
}: SubjectStatRowProps) => {
  const palette = usePalette();
  const tone = palette.tones[look.accent];
  const note =
    total > 0 ? `${correct} / ${total} to‘g‘ri javob` : "Hali boshlanmagan";

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${name}, ${percent}%, ${note}`}
      style={styles.card}
    >
      <Art name={look.badge} size={50} style={styles.badge} />
      <View style={styles.body}>
        <View style={styles.head}>
          <AppText
            size={16}
            weight="bold"
            numberOfLines={1}
            style={styles.name}
          >
            {name}
          </AppText>
          <AppText size={14} weight="bold" color={tone.solid}>
            {`${percent}%`}
          </AppText>
        </View>
        <ProgressBar percent={percent} height={7} color={tone.gradient[1]} />
        <AppText size={13} color="muted" numberOfLines={1}>
          {note}
        </AppText>
      </View>
      <Icon
        name="chevronRight"
        size={18}
        color={palette.muted}
        strokeWidth={2.4}
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(13),
    paddingVertical: s(10),
    paddingLeft: s(10),
    paddingRight: s(14),
  },
  badge: {
    boxShadow: liteShadow("0px 5px 8px 0px rgba(20, 50, 150, 0.2)"),
    borderRadius: s(25),
  },
  body: { flex: 1, gap: s(6) },
  head: { flexDirection: "row", justifyContent: "space-between", gap: s(8) },
  name: { flexShrink: 1 },
});

export default memo(SubjectStatRow);
