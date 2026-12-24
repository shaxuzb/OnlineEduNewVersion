import React, { memo, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import { s, shadow, usePalette } from "@/src/theme";
import SquaredPaper from "./SquaredPaper";

type SolutionWorkProps = {
  /** Solution photos; without them the card says so. */
  children?: ReactNode;
  height: number;
};

/** The worked solution on squared paper. */
const SolutionWork = ({ children, height }: SolutionWorkProps) => {
  const palette = usePalette();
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
        <SquaredPaper />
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
