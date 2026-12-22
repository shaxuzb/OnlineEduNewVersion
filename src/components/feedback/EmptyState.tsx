import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import { IllustrationName, s } from "@/src/theme";
import AppText from "../ui/AppText";
import Appear from "../ui/Appear";
import Art from "../ui/Art";
import Button from "../ui/Button";
import Floating from "../ui/Floating";
import type { IconName } from "../ui/Icon";

type EmptyStateProps = {
  art: IllustrationName;
  title: string;
  description: string;
  action?: { title: string; icon?: IconName; onPress: () => void };
};

/** Friendly full-page message: 3D art, title, explanation, one action. */
const EmptyState = ({ art, title, description, action }: EmptyStateProps) => (
  <View style={styles.container}>
    <Appear kind="pop">
      <Floating>
        <Art name={art} size={216} />
      </Floating>
    </Appear>
    <AppText
      accessibilityRole="header"
      size={23}
      weight="bold"
      color="heading"
      align="center"
      style={styles.title}
    >
      {title}
    </AppText>
    <AppText size={15.5} color="muted" align="center">
      {description}
    </AppText>
    {action ? <Button {...action} style={styles.action} /> : null}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: s(6),
    paddingHorizontal: s(34),
    paddingVertical: s(20),
  },
  title: { marginTop: s(4) },
  action: { minWidth: s(210), marginTop: s(16) },
});

export default memo(EmptyState);
