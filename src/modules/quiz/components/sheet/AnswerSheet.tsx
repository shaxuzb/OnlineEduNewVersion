import React, { ReactNode, useCallback, useEffect, useMemo } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import LinearGradient from "@/src/components/ui/LinearGradient";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import Chip from "@/src/components/ui/Chip";
import { s, usePalette } from "@/src/theme";
import { getSheetRest, SheetRest } from "../../utils/sheetHeights";
import { useTestStage } from "./TestStage";
import { liteShadow } from "@/src/utils/devicePerformance";

type AnswerSheetProps = {
  title: string;
  /** Short progress note next to the title, e.g. "4 / 45 belgilandi". */
  note?: string;
  onClose: () => void;
  /** A list that fills the sheet. */
  children: ReactNode;
};

const MOVE = { duration: 260, easing: Easing.out(Easing.cubic) };

/**
 * Answers over the lower part of the test book. Drag the header up for more
 * rows, down to close. Nothing dims or blocks the book behind it.
 */
const AnswerSheet = ({ title, note, onClose, children }: AnswerSheetProps) => {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { compact, tall, onSheetResting } = useTestStage();
  const compactOffset = tall - compact;
  // Distance pulled down from the tall position; `tall` is off screen.
  const offset = useSharedValue(tall);
  const dragStart = useSharedValue(0);
  // While compact, the lower part of the sheet is below the screen edge.
  const [hidden, setHidden] = React.useState(compactOffset);

  const handleRest = useCallback(
    (rest: SheetRest) => {
      if (rest === "closed") {
        onClose();
        return;
      }
      setHidden(rest === "tall" ? 0 : compactOffset);
      onSheetResting(true);
    },
    [compactOffset, onClose, onSheetResting],
  );

  const moveTo = useCallback(
    (rest: SheetRest) => {
      "worklet";
      const target =
        rest === "tall" ? 0 : rest === "compact" ? compactOffset : tall;
      if (rest === "closed") runOnJS(onSheetResting)(false);
      offset.value = withTiming(target, MOVE, (finished) => {
        if (finished) runOnJS(handleRest)(rest);
      });
    },
    [compactOffset, handleRest, offset, onSheetResting, tall],
  );

  useEffect(() => {
    moveTo("compact");
    return () => onSheetResting(false);
    // Opens once; a new screen size only changes the next rest.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback(() => moveTo("closed"), [moveTo]);

  // Android back closes the sheet before it can leave the test.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);

  const drag = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([-6, 6])
        .onStart(() => {
          dragStart.value = offset.value;
          // Rows fill the whole sheet before its lower part comes into view.
          runOnJS(setHidden)(0);
        })
        .onUpdate((event) => {
          offset.value = Math.min(
            tall,
            Math.max(0, dragStart.value + event.translationY),
          );
        })
        .onEnd((event) => {
          moveTo(getSheetRest(offset.value, event.velocityY, compact, tall));
        }),
    [compact, dragStart, moveTo, offset, tall],
  );

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.sheet,
        { height: tall, backgroundColor: palette.sheet[1] },
        sheetStyle,
      ]}
    >
      <LinearGradient colors={palette.sheet} style={styles.fill}>
        <GestureDetector gesture={drag}>
          <View collapsable={false} style={styles.handle}>
            <View
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel="Javoblar oynasi balandligi"
              accessibilityActions={[
                { name: "increment" },
                { name: "decrement" },
              ]}
              onAccessibilityAction={({ nativeEvent }) =>
                moveTo(
                  nativeEvent.actionName === "increment" ? "tall" : "compact",
                )
              }
              style={[styles.grabber, { backgroundColor: palette.track }]}
            />
            <View style={styles.header}>
              <AppText
                accessibilityRole="header"
                size={19}
                weight="bold"
                color="heading"
                numberOfLines={1}
                style={styles.title}
              >
                {title}
              </AppText>
              {note ? (
                <Chip label={note} tone="blue" style={styles.chip} />
              ) : null}
              <Button
                title="Tayyor"
                size="small"
                onPress={close}
                style={styles.done}
              />
            </View>
          </View>
        </GestureDetector>
        <View
          style={[
            styles.fill,
            { paddingBottom: hidden + Math.max(insets.bottom, s(4)) },
          ]}
        >
          {children}
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    borderTopLeftRadius: s(28),
    borderTopRightRadius: s(28),
    overflow: "hidden",
    boxShadow: liteShadow("0px -12px 34px 0px rgba(6, 18, 80, 0.26)"),
  },
  fill: { flex: 1 },
  handle: { paddingTop: s(9), paddingBottom: s(10) },
  grabber: {
    width: s(44),
    height: s(5),
    borderRadius: s(3),
    alignSelf: "center",
    marginBottom: s(8),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    paddingLeft: s(20),
    paddingRight: s(14),
  },
  title: { flex: 1 },
  chip: { alignSelf: "center" },
  done: { minWidth: s(92) },
});

export default AnswerSheet;
