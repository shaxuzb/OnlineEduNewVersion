import React, { memo, ReactNode, useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Path, Pattern, Rect } from "react-native-svg";
import AppText from "@/src/components/ui/AppText";
import { s, shadow, usePalette } from "@/src/theme";

const CELL = 17;

type SolutionWorkProps = {
  /** Solution photos; without them the card says so. */
  children?: ReactNode;
  height: number;
};

/** The worked solution on squared paper. */
const SolutionWork = ({ children, height }: SolutionWorkProps) => {
  const palette = usePalette();
  const id = `squares${useId().replace(/:/g, "")}`;
  return (
    <View
      style={[
        styles.card,
        {
          height,
          backgroundColor: palette.card,
          boxShadow: shadow(palette.shadow, 10, 24),
        },
      ]}
    >
      <View style={styles.clip}>
        <Svg
          width="100%"
          height="100%"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Defs>
            <Pattern
              id={id}
              width={s(CELL)}
              height={s(CELL)}
              patternUnits="userSpaceOnUse"
            >
              <Path
                d={`M ${s(CELL)} 0 L 0 0 0 ${s(CELL)}`}
                fill="none"
                stroke={palette.divider}
                strokeWidth={1}
              />
            </Pattern>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
        {children ?? (
          <View style={styles.empty}>
            <AppText size={15.5} weight="semibold" color="muted">
              Rasm yuklanmagan
            </AppText>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderRadius: s(24) },
  clip: { flex: 1, borderRadius: s(24), overflow: "hidden" },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
});

export default memo(SolutionWork);
