import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Icon from "@/src/components/ui/Icon";
import { MockTestChapter } from "@/src/types";
import { s, usePalette } from "@/src/theme";
import { getMockTestCardMeta } from "../utils/mockTestCardUtils";

type MockTestCardProps = {
  chapter: MockTestChapter;
  onPress: () => void;
};

const MockTestCard = ({ chapter, onPress }: MockTestCardProps) => {
  const palette = usePalette();
  const meta = getMockTestCardMeta(chapter);

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${meta.title}${meta.hasAccess ? "" : ", premium mock test"}`}
      style={styles.card}
    >
      <Art name="test" size={60} />
      <View style={styles.texts}>
        <Chip label="MOCK TEST" tone={meta.hasAccess ? "blue" : "amber"} />
        <AppText size={16} weight="bold" color="heading" numberOfLines={2}>
          {meta.title}
        </AppText>
      </View>
      {meta.hasAccess ? (
        <Icon name="chevronRight" size={18} color={palette.muted} />
      ) : (
        <Icon name="crown" size={22} color="#F79D22" />
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(12),
    paddingVertical: s(8),
    paddingLeft: s(8),
    paddingRight: s(14),
  },
  texts: { flex: 1, gap: s(5) },
});

export default memo(MockTestCard);
