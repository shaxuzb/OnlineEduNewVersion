import React, { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AccentKey, GradientStops, radius, s, usePalette } from "@/src/theme";
import ScreenHeader, { ScreenHeaderProps } from "./ScreenHeader";

/** How far the sheet slides over the blue area. */
const OVERLAP = radius.xl;

type ScreenProps = ScreenHeaderProps & {
  /** Header in a subject's colors. Blue by default. */
  accent?: AccentKey;
  /** Any other header colors. */
  gradient?: GradientStops;
  /** Content of the blue area under the header. */
  hero?: ReactNode;
  /** Buttons that stay below the content. */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Frame of every screen: blue header, optional hero and the light sheet that
 * holds the content. The content scrolls inside the sheet.
 */
const Screen = ({
  accent,
  gradient,
  hero,
  footer,
  children,
  ...header
}: ScreenProps) => {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const colors =
    gradient ?? (accent ? palette.tones[accent].gradient : palette.header);

  return (
    <View style={[styles.root, { backgroundColor: palette.sheet[1] }]}>
      <LinearGradient
        colors={colors}
        start={{ x: 0.35, y: 0 }}
        end={{ x: 0.65, y: 1 }}
        style={{
          paddingTop: insets.top + s(2),
          paddingBottom: OVERLAP + s(14),
        }}
      >
        <ScreenHeader {...header} />
        {hero}
      </LinearGradient>
      <LinearGradient colors={palette.sheet} style={styles.sheet}>
        <View style={styles.body}>{children}</View>
        {footer ? (
          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, s(8)) + s(8) },
            ]}
          >
            <LinearGradient
              pointerEvents="none"
              colors={[`${palette.sheet[1]}00`, palette.sheet[1]]}
              style={styles.fade}
            />
            {footer}
          </View>
        ) : null}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  sheet: {
    flex: 1,
    marginTop: -OVERLAP,
    borderTopLeftRadius: OVERLAP,
    borderTopRightRadius: OVERLAP,
    overflow: "hidden",
  },
  body: { flex: 1 },
  footer: { paddingHorizontal: s(16), paddingTop: s(8), gap: s(10) },
  fade: { position: "absolute", left: 0, right: 0, top: -s(18), height: s(18) },
});

export default Screen;
