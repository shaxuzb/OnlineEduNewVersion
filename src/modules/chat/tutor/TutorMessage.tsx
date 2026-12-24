import React, { memo, useMemo } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import GradientSurface from "@/src/components/ui/GradientSurface";
import MathAnswer from "@/src/components/ui/MathAnswer";
import { dropShadow, gloss, GUTTER, s, usePalette } from "@/src/theme";
import { parseTutorText } from "./tutorText";
import type { TutorMessageData } from "./useTutorChat";

export const TutorAvatar = memo(function TutorAvatar() {
  const palette = usePalette();
  return (
    <View style={[styles.avatar, { backgroundColor: palette.selected }]}>
      <Art name="badgeAi" size={31} />
    </View>
  );
});

/** One message: the student's on the right, the tutor's on the left. */
const TutorMessage = ({ message }: { message: TutorMessageData }) => {
  const palette = usePalette();
  const lineWidth = useWindowDimensions().width - AROUND_FORMULA;
  const isOwn = message.role === "user";
  const blocks = useMemo(
    () => (isOwn ? [] : parseTutorText(message.text)),
    [isOwn, message.text],
  );

  if (isOwn) {
    return (
      <GradientSurface
        colors={palette.buttons.primary.gradient}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
        radius={SENT_SHAPE}
        shadow={`0px 8px 16px 0px ${palette.buttons.primary.glow}`}
        inset={gloss(0.4)}
        style={styles.sent}
        contentStyle={styles.padding}
      >
        <AppText size={16} color="white" selectable>
          {message.text}
        </AppText>
      </GradientSurface>
    );
  }

  return (
    <View style={styles.row}>
      <TutorAvatar />
      <View
        style={[
          styles.received,
          styles.padding,
          {
            backgroundColor: palette.card,
            ...dropShadow(palette.shadow, 8, 18),
          },
        ]}
      >
        {blocks.map((block, index) =>
          block.type === "formula" ? (
            <View
              key={index}
              style={[styles.formula, { backgroundColor: palette.inset }]}
            >
              <MathAnswer
                math={block.math}
                maxHeight={s(110)}
                lineWidth={lineWidth}
              />
            </View>
          ) : (
            <AppText key={index} size={16} selectable>
              {block.runs.map((run, i) =>
                run.bold ? (
                  <AppText key={i} size={16} weight="bold">
                    {run.text}
                  </AppText>
                ) : (
                  run.text
                ),
              )}
            </AppText>
          ),
        )}
      </View>
    </View>
  );
};

/** Screen edges, avatar and the paddings of the bubble and the formula. */
const AROUND_FORMULA = 2 * GUTTER + s(34 + 8 + 2 * 16 + 2 * 10);
const SENT_SHAPE = { borderRadius: s(24), borderBottomRightRadius: s(8) };

const styles = StyleSheet.create({
  sent: { maxWidth: "78%", marginVertical: s(6), alignSelf: "flex-end" },
  padding: { paddingVertical: s(12), paddingHorizontal: s(16) },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: s(8),
    marginVertical: s(6),
  },
  received: {
    flexShrink: 1,
    gap: s(9),
    borderRadius: s(24),
    borderBottomLeftRadius: s(8),
  },
  formula: {
    alignItems: "center",
    paddingVertical: s(12),
    paddingHorizontal: s(10),
    borderRadius: s(16),
  },
  avatar: {
    width: s(34),
    height: s(34),
    borderRadius: s(17),
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(TutorMessage);
