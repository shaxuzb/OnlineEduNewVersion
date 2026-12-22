import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Icon, { IconName } from "@/src/components/ui/Icon";
import Tile from "@/src/components/ui/Tile";
import { s, ToneKey, usePalette } from "@/src/theme";
import { NewsItem } from "@/src/types";

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60),
  );

  if (diffInHours < 1) return "Hozirgina";
  if (diffInHours < 24) return `${diffInHours} soat oldin`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return "Kecha";
  if (diffInDays < 7) return `${diffInDays} kun oldin`;

  return date.toLocaleDateString("uz-UZ");
}

// 1 = warning, 2 = information, 3 = news.
const TYPES: Record<number, { tone: ToneKey; icon: IconName }> = {
  1: { tone: "amber", icon: "bell" },
  2: { tone: "blue", icon: "chat" },
  3: { tone: "green", icon: "check" },
};

/** One announcement. */
export const NewsCard = memo(function NewsCard({ item }: { item: NewsItem }) {
  const palette = usePalette();
  const type = TYPES[item.newsType] ?? TYPES[2];

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Tile tone={type.tone} icon={type.icon} size={42} radius={15} />
        <View style={styles.titles}>
          <View style={styles.titleRow}>
            <AppText
              size={16}
              weight="bold"
              numberOfLines={1}
              style={styles.title}
            >
              {item.title}
            </AppText>
            {item.isPinned ? (
              <Icon name="pin" size={15} color={palette.primary} />
            ) : null}
          </View>
          <AppText size={13} color="muted">
            {formatDate(item.createdAt)}
          </AppText>
        </View>
        {!item.isPublished ? <Chip label="Draft" tone="amber" /> : null}
      </View>
      <AppText size={14.5} numberOfLines={3} style={styles.body}>
        {item.body}
      </AppText>
    </Card>
  );
});

const styles = StyleSheet.create({
  card: { padding: s(16), gap: s(10) },
  header: { flexDirection: "row", alignItems: "center", gap: s(12) },
  titles: { flex: 1, gap: s(1) },
  titleRow: { flexDirection: "row", alignItems: "center", gap: s(6) },
  title: { flexShrink: 1 },
  body: { lineHeight: s(21) },
});
