import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Card from "@/src/components/ui/Card";
import Icon, { IconName } from "@/src/components/ui/Icon";
import { IllustrationName, s, usePalette } from "@/src/theme";

export type InfoItem = { icon: IconName; label: string; value: string };

type InfoCardProps = {
  art: IllustrationName;
  title: string;
  items: InfoItem[];
};

/** Titled card of label/value lines. */
const InfoCard = ({ art, title, items }: InfoCardProps) => {
  const palette = usePalette();

  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <Art name={art} size={54} />
        <AppText
          accessibilityRole="header"
          size={18}
          weight="bold"
          color="heading"
        >
          {title}
        </AppText>
      </View>
      <View style={styles.items}>
        {items.map((item) => (
          <View key={item.label} style={styles.item}>
            <Icon name={item.icon} size={21} color={palette.primary} />
            <View style={styles.texts}>
              <AppText size={13} color="muted">
                {item.label}
              </AppText>
              <AppText size={16} weight="semibold" selectable>
                {item.value}
              </AppText>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { paddingTop: s(14), paddingHorizontal: s(16), paddingBottom: s(16) },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    marginTop: -s(4),
    marginLeft: -s(8),
    marginBottom: s(6),
  },
  items: { gap: s(11) },
  item: { flexDirection: "row", alignItems: "center", gap: s(12) },
  texts: { flex: 1 },
});

export default memo(InfoCard);
