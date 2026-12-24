import React, { memo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import AppText from "@/src/components/ui/AppText";
import Art from "@/src/components/ui/Art";
import Card from "@/src/components/ui/Card";
import Chip from "@/src/components/ui/Chip";
import Icon, { IconName } from "@/src/components/ui/Icon";
import { GUTTER, s, ToneKey, usePalette } from "@/src/theme";

type Starter = {
  icon: IconName;
  tone: ToneKey;
  title: string;
  note: string;
  question: string;
};

const STARTERS: Starter[] = [
  {
    icon: "bulb",
    tone: "blue",
    title: "Mavzuni tushuntir",
    note: "Amallar tartibi",
    question: "Amallar tartibini tushuntirib bering.",
  },
  {
    icon: "replay",
    tone: "red",
    title: "Xatomni top",
    note: "32 − 24 : 8 · 3",
    question: "32 − 24 : 8 · 3 misolida menda 3 chiqdi. Qayerda xato qildim?",
  },
  {
    icon: "keyboard",
    tone: "green",
    title: "Mashq qildir",
    note: "Kasrlar bo‘yicha",
    question: "Kasrlarni bo‘lish bo‘yicha menga bitta misol bering.",
  },
  {
    icon: "bars",
    tone: "amber",
    title: "Tenglama yechamiz",
    note: "2(x + 3) − 4 = 10",
    question: "2(x + 3) − 4 = 10 tenglamani qanday yechaman?",
  },
];

/** First look of the tutor: a greeting and questions to start with. */
const TutorIntro = ({ onAsk }: { onAsk: (question: string) => void }) => {
  const { tones } = usePalette();
  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.greeting}>
        <View style={styles.words}>
          <AppText size={22} weight="bold" color="heading">
            Salom! Bugun nimani tushunamiz?
          </AppText>
          <Chip label="Sinov rejimi" tone="green" />
        </View>
        <Art name="ai" size={132} />
      </View>
      <View style={styles.grid}>
        {STARTERS.map(({ icon, tone, title, note, question }) => (
          <Card
            key={title}
            accessibilityLabel={`${title}: ${note}`}
            onPress={() => onAsk(question)}
            style={styles.card}
          >
            <View style={[styles.icon, { backgroundColor: tones[tone].soft }]}>
              <Icon name={icon} size={20} color={tones[tone].onSoft} />
            </View>
            <AppText size={15.5} weight="bold" color="heading">
              {title}
            </AppText>
            <AppText size={13} color="muted">
              {note}
            </AppText>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { padding: GUTTER, gap: s(14) },
  greeting: { flexDirection: "row", alignItems: "center", gap: s(6) },
  words: { flex: 1, gap: s(8) },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: s(11) },
  card: { flexBasis: "45%", flexGrow: 1, gap: s(2) },
  icon: {
    width: s(36),
    height: s(36),
    marginBottom: s(6),
    borderRadius: s(12),
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(TutorIntro);
