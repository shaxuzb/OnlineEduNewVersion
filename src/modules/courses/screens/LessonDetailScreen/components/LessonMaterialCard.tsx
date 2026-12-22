import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Card from "@/src/components/ui/Card";
import Icon from "@/src/components/ui/Icon";
import { IllustrationName, s, shadow, usePalette } from "@/src/theme";

type LessonMaterialCardProps = {
  art: IllustrationName;
  title: string;
  subtitle: string;
  locked: boolean;
  onPress: () => void;
};

const LessonMaterialCard = ({
  art,
  title,
  subtitle,
  locked,
  onPress,
}: LessonMaterialCardProps) => {
  const palette = usePalette();

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={locked ? `${title}, Premium` : title}
      style={styles.card}
    >
      <Art name={art} size={72} />
      <View style={styles.texts}>
        <AppText size={17} weight="bold" color="heading">
          {title}
        </AppText>
        <AppText size={14} color="muted">
          {subtitle}
        </AppText>
      </View>
      <View
        style={[
          styles.arrow,
          {
            backgroundColor: palette.card,
            boxShadow: shadow(palette.shadow, 5, 10),
          },
        ]}
      >
        {locked ? (
          <Icon name="crown" size={19} color="#F79D22" />
        ) : (
          <Icon
            name="arrowRight"
            size={18}
            color={palette.primary}
            strokeWidth={2.4}
          />
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    paddingVertical: s(6),
    paddingLeft: s(6),
    paddingRight: s(14),
  },
  texts: { flex: 1, gap: 2 },
  arrow: {
    width: s(34),
    height: s(34),
    borderRadius: s(17),
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(LessonMaterialCard);
