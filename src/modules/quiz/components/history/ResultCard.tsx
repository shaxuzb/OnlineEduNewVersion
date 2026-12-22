import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Icon from "@/src/components/ui/Icon";
import Tile from "@/src/components/ui/Tile";
import { s, ToneKey, usePalette } from "@/src/theme";
import { ResultStatus } from "./types";
import type { IconName } from "@/src/components/ui/Icon";

// Red = no score, green = passed, amber = personal best.
const STATUS: Record<ResultStatus, { tone: ToneKey; icon: IconName }> = {
  fail: { tone: "red", icon: "close" },
  pass: { tone: "green", icon: "check" },
  best: { tone: "amber", icon: "bars" },
};

type ResultCardProps = {
  date: string;
  time: string;
  score: number;
  maxScore: number;
  percent: number;
  status: ResultStatus;
  onPress: () => void;
};

/** One attempt: when, how many points and the percent. */
export const ResultCard = memo(function ResultCard({
  date,
  time,
  score,
  maxScore,
  percent,
  status,
  onPress,
}: ResultCardProps) {
  const palette = usePalette();
  const { tone, icon } = STATUS[status];
  return (
    <Card
      style={styles.card}
      onPress={onPress}
      accessibilityLabel={`${date} ${time}, ${score} / ${maxScore} ball. Natijani ochish`}
    >
      <View style={styles.row}>
        <Tile tone={tone} icon={icon} strokeWidth={3} />
        <View style={styles.body}>
          <AppText size={13} color="muted">{`${date}, ${time}`}</AppText>
          <AppText size={18} weight="bold">
            {score}
            <AppText size={14} color="muted">{` / ${maxScore} ball`}</AppText>
          </AppText>
        </View>
        <Chip
          label={`${Math.round(percent)}%`}
          tone={tone}
          style={styles.chip}
        />
        <Icon
          name="chevronRight"
          size={18}
          color={palette.muted}
          strokeWidth={2.4}
        />
      </View>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { paddingVertical: s(10), paddingLeft: s(10), paddingRight: s(14) },
  row: { flexDirection: "row", alignItems: "center", gap: s(13) },
  body: { flex: 1, gap: s(1) },
  chip: { alignSelf: "center" },
});
