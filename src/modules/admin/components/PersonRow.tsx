import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Card from "@/src/components/ui/Card";
import Tile from "@/src/components/ui/Tile";
import { getInitials } from "@/src/components/ui/Avatar";
import { s, ToneKey, usePalette } from "@/src/theme";

type PersonRowProps = {
  userId: number;
  name: string;
  /** Last message, or the phone number in search results. */
  detail: string;
  /** Right side: the time of the last message or the plan. */
  note?: string;
  unread?: number;
  onPress: (userId: number, name: string) => void;
};

const TONES: ToneKey[] = ["blue", "violet", "green", "amber", "teal"];

/** One student in the admin's lists. */
const PersonRow = ({
  userId,
  name,
  detail,
  note,
  unread = 0,
  onPress,
}: PersonRowProps) => {
  const palette = usePalette();
  const hasUnread = unread > 0;

  return (
    <Card
      onPress={() => onPress(userId, name)}
      accessibilityLabel={
        hasUnread ? `${name}, ${unread} ta o‘qilmagan xabar` : name
      }
      style={styles.card}
    >
      <Tile
        tone={TONES[userId % TONES.length]}
        label={getInitials(name)}
        size={48}
        radius={24}
      />
      <View style={styles.texts}>
        <View style={styles.line}>
          <AppText
            size={16}
            weight="bold"
            numberOfLines={1}
            style={styles.grow}
          >
            {name}
          </AppText>
          {note ? (
            <AppText
              size={12.5}
              weight="semibold"
              color={hasUnread ? "link" : "muted"}
              numberOfLines={1}
              style={styles.note}
            >
              {note}
            </AppText>
          ) : null}
        </View>
        <View style={styles.line}>
          <AppText
            size={14}
            weight={hasUnread ? "semibold" : "medium"}
            color={hasUnread ? "text" : "muted"}
            numberOfLines={1}
            style={styles.grow}
          >
            {detail}
          </AppText>
          {hasUnread ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: palette.buttons.primary.gradient[1] },
              ]}
            >
              <AppText size={12} weight="bold" color="white">
                {unread > 99 ? "99+" : unread}
              </AppText>
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: s(12) },
  texts: { flex: 1, gap: s(3) },
  line: { flexDirection: "row", alignItems: "center", gap: s(8) },
  grow: { flex: 1 },
  note: { maxWidth: "45%" },
  badge: {
    minWidth: s(22),
    height: s(22),
    borderRadius: s(11),
    paddingHorizontal: s(6),
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(PersonRow);
