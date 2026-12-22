import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { s } from "@/src/theme";
import AppText from "../ui/AppText";
import ProgressBar from "../ui/ProgressBar";

/** Small progress line for the header, under the subject's name. */
const SubjectProgress = ({ percent }: { percent: number }) => (
  <View style={styles.row}>
    <ProgressBar
      percent={percent}
      height={5}
      color="#FFFFFF"
      trackColor="rgba(255, 255, 255, 0.4)"
      style={styles.bar}
    />
    <AppText size={12.5} weight="bold" color="white">
      {percent}%
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: s(8) },
  bar: { width: s(110) },
});

export default memo(SubjectProgress);
