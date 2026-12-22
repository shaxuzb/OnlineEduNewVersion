import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import AppText from "@/src/components/ui/AppText";
import Icon from "@/src/components/ui/Icon";
import PressableScale from "@/src/components/ui/PressableScale";
import { s, usePalette } from "@/src/theme";
import { liteShadow } from "@/src/utils/devicePerformance";

/** Chalk notes on the board behind the play button. */
const NOTES = [
  { text: "ℕ = {1, 2, 3, 4, 5, …}", top: 26, left: 24, size: 21, alpha: 0.9 },
  { text: "ℕ ⊂ ℤ ⊂ ℚ", top: 62, left: 24, size: 17, alpha: 0.75 },
  { text: "a + b = b + a", bottom: 26, right: 22, size: 16, alpha: 0.5 },
];

type LessonVideoCardProps = { locked: boolean; onPress: () => void };

const LessonVideoCard = ({ locked, onPress }: LessonVideoCardProps) => {
  const palette = usePalette();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={
        locked ? "Video dars, Premium" : "Video darsni ochish"
      }
      onPress={onPress}
      pressedScale={0.98}
      style={styles.host}
    >
      <LinearGradient
        colors={["#16337F", "#0C1F57"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.board}
      >
        {NOTES.map(({ text, size, alpha, ...position }) => (
          <AppText
            key={text}
            size={size}
            weight="semibold"
            color={`rgba(255, 255, 255, ${alpha})`}
            numberOfLines={1}
            style={[
              styles.note,
              {
                top: position.top === undefined ? undefined : s(position.top),
                left:
                  position.left === undefined ? undefined : s(position.left),
                bottom:
                  position.bottom === undefined
                    ? undefined
                    : s(position.bottom),
                right:
                  position.right === undefined ? undefined : s(position.right),
              },
            ]}
          >
            {text}
          </AppText>
        ))}
        <View style={styles.play}>
          <Icon
            name="play"
            size={32}
            color={palette.buttons.primary.gradient[1]}
          />
        </View>
        {locked ? (
          <View style={styles.crown}>
            <Icon name="crown" size={22} color="#F79D22" />
          </View>
        ) : null}
      </LinearGradient>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  host: {
    height: s(204),
    borderRadius: s(24),
    boxShadow: liteShadow("0px 14px 26px 0px rgba(12, 31, 87, 0.28)"),
  },
  board: {
    flex: 1,
    borderRadius: s(24),
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  note: { position: "absolute" },
  play: {
    width: s(64),
    height: s(64),
    borderRadius: s(32),
    paddingLeft: s(3),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    boxShadow:
      "0px 0px 0px 8px rgba(255, 255, 255, 0.2), 0px 10px 22px 0px rgba(0, 0, 0, 0.3)",
  },
  crown: {
    position: "absolute",
    top: s(14),
    right: s(14),
    width: s(38),
    height: s(38),
    borderRadius: s(19),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
});

export default memo(LessonVideoCard);
