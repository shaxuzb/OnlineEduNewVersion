import React, { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInDown,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppText from "@/src/components/ui/AppText";
import { s } from "@/src/theme";
import { VIDEO } from "./videoTheme";

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

type SpeedMenuProps = {
  rate: number;
  onSelect: (rate: number) => void;
  onClose: () => void;
};

/**
 * Playback speeds along the bottom edge. A layer of the player, not a Modal,
 * so it turns with the video.
 */
const SpeedMenu = ({ rate, onSelect, onClose }: SpeedMenuProps) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View
        entering={FadeIn.duration(160)}
        exiting={FadeOut.duration(140)}
        style={[StyleSheet.absoluteFill, styles.backdrop]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Yopish"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View
        entering={SlideInDown.duration(220)}
        style={[
          styles.panel,
          { paddingBottom: Math.max(insets.bottom, s(12)) + s(8) },
        ]}
      >
        <AppText size={17} weight="bold" color="white">
          Tezlik
        </AppText>
        <View style={styles.rates}>
          {RATES.map((value) => {
            const isActive = value === rate;
            return (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ checked: isActive }}
                accessibilityLabel={`Tezlik ${value}`}
                onPress={() => onSelect(value)}
                style={({ pressed }) => [
                  styles.rate,
                  isActive && styles.active,
                  pressed && styles.pressed,
                ]}
              >
                <AppText size={15} weight="bold" color="white">
                  {`${value}x`}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: { backgroundColor: "rgba(4, 12, 40, 0.5)" },
  panel: {
    position: "absolute",
    bottom: 0,
    alignSelf: "center",
    width: "100%",
    maxWidth: 560,
    gap: s(14),
    paddingTop: s(18),
    paddingHorizontal: s(18),
    borderTopLeftRadius: s(28),
    borderTopRightRadius: s(28),
    backgroundColor: VIDEO.panel,
  },
  rates: { flexDirection: "row", flexWrap: "wrap", gap: s(8) },
  rate: {
    flexGrow: 1,
    flexBasis: "28%",
    height: s(46),
    borderRadius: s(23),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  active: { backgroundColor: VIDEO.accent },
  pressed: { opacity: 0.75 },
});

export default memo(SpeedMenu);
