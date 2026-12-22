import React, { memo, useMemo } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Screen } from "@/src/components/layout";
import EmptyState from "@/src/components/feedback/EmptyState";
import LoadingData from "@/src/components/feedback/LoadingData";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Ball from "@/src/components/ui/Ball";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Floating from "@/src/components/ui/Floating";
import KeyValue from "@/src/components/ui/KeyValue";
import ProgressRing from "@/src/components/ui/ProgressRing";
import TextButton from "@/src/components/ui/TextButton";
import { GUTTER, IllustrationName, s } from "@/src/theme";
import NumberGrid, { GridCell } from "./NumberGrid";
import PremiumCrown from "./PremiumCrown";

export type ResultRow = { label: string; value: string; color?: string };

/** Wrong or skipped question labels, per sub-test. */
export type WrongGroup = { subTest: string; labels: string[] };

type ResultsLayoutProps = {
  title: string;
  state: "loading" | "missing" | "ready";
  /** Shown in the ring: the percent, or a certificate level. */
  ringValue?: string;
  percent?: number;
  message?: string;
  rows?: ResultRow[];
  wrongGroups?: WrongGroup[];
  hasSolutionAccess: boolean;
  /** Left out when the attempt was opened from the history. */
  onOpenHistory?: () => void;
  onOpenSolution: () => void;
  onFinish: () => void;
  /** Main button; "Yakunlash" after a test, "Qaytish" when only looking back. */
  finishTitle?: string;
  art?: IllustrationName;
};

/** Words for the score, from a miss to a great result. */
export const resultMessage = (percent: number) => {
  if (percent >= 70) return "Zo‘r natija!";
  if (percent >= 40) return "Yaxshi natija, davom eting!";
  if (percent > 0) return "Boshlanishi bor, davom eting!";
  return "Bu safar chiqmadi, yana urinib ko‘ring";
};

const resultArt = (percent: number): IllustrationName =>
  percent > 0 ? "trophy" : "target";

/** Score, answer summary and next steps after any finished test. */
const ResultsLayout = ({
  title,
  state,
  ringValue,
  percent = 0,
  message,
  rows = [],
  wrongGroups = [],
  hasSolutionAccess,
  onOpenHistory,
  onOpenSolution,
  onFinish,
  finishTitle = "Yakunlash",
  art,
}: ResultsLayoutProps) => {
  const groups = useMemo(
    () =>
      wrongGroups.map((group) => ({
        subTest: group.subTest,
        cells: group.labels.map<GridCell>((label, index) => ({
          key: `${label}-${index}`,
          label,
          tone: "wrong",
        })),
      })),
    [wrongGroups],
  );

  if (state === "loading") {
    return (
      <Screen title={title} onBack={onFinish}>
        <LoadingData label="Natijalar yuklanmoqda..." />
      </Screen>
    );
  }

  if (state === "missing") {
    return (
      <Screen title={title} onBack={onFinish}>
        <EmptyState
          art="shield"
          title="Natijalar topilmadi"
          description="Natija hali saqlanmagan bo‘lishi mumkin. Birozdan keyin tarixdan ko‘ring."
          action={{ title: finishTitle, onPress: onFinish }}
        />
      </Screen>
    );
  }

  return (
    <Screen
      title={title}
      // The footer's main button is the only way out, so there is no second
      // exit in the header.
      back="none"
      hero={
        <View style={styles.hero}>
          <View style={styles.ring}>
            <ProgressRing size={142} percent={percent} value={ringValue} />
          </View>
          <Ball tone="violet" size={12} style={styles.ball} />
          <Appear kind="pop" delay={120} style={styles.art}>
            <Floating>
              <Art name={art ?? resultArt(percent)} size={176} />
            </Floating>
          </Appear>
        </View>
      }
      footer={
        <>
          {onOpenHistory ? (
            <TextButton
              title="Tarixni ko‘rish"
              color="link"
              onPress={onOpenHistory}
              style={styles.history}
            />
          ) : null}
          <View style={styles.actions}>
            <View style={styles.solution}>
              <Button
                title="Natijani ko‘rish"
                variant="secondary"
                icon="eye"
                onPress={onOpenSolution}
              />
              {hasSolutionAccess ? null : <PremiumCrown />}
            </View>
            <Button
              title={finishTitle}
              onPress={onFinish}
              style={styles.finish}
            />
          </View>
        </>
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Appear index={0}>
          <AppText
            accessibilityRole="header"
            size={21}
            weight="bold"
            color="heading"
            align="center"
            style={styles.message}
          >
            {message ?? resultMessage(percent)}
          </AppText>
        </Appear>
        <Appear index={1}>
          <Card style={styles.rows}>
            {rows.map((row) => (
              <KeyValue key={row.label} {...row} />
            ))}
          </Card>
        </Appear>
        {groups.length > 0 ? (
          <Appear index={2}>
            <Card style={styles.wrong}>
              <AppText size={16} weight="bold" color="heading">
                Xato yoki ishlanmagan misollar
              </AppText>
              {groups.map((group) => (
                <View key={group.subTest} style={styles.group}>
                  {groups.length > 1 ? (
                    <AppText size={14} weight="semibold" color="muted">
                      {`${group.subTest}-test`}
                    </AppText>
                  ) : null}
                  <NumberGrid cells={group.cells} />
                </View>
              ))}
              <AppText size={13.5} color="muted">
                Ushbu misollarni qayta yechishni tavsiya qilamiz!
              </AppText>
            </Card>
          </Appear>
        ) : null}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { height: s(164) },
  ring: { position: "absolute", left: s(26), top: s(10) },
  ball: { left: s(180), top: s(14) },
  art: { position: "absolute", right: s(10), top: -s(6) },
  content: {
    gap: s(13),
    paddingTop: s(20),
    paddingBottom: s(20),
    paddingHorizontal: GUTTER,
  },
  message: { lineHeight: s(25), paddingHorizontal: s(8) },
  rows: { gap: s(9), padding: s(16) },
  wrong: { gap: s(11), padding: s(16) },
  group: { gap: s(8) },
  history: { alignSelf: "center" },
  actions: { flexDirection: "row", gap: s(12) },
  solution: { flex: 1.25 },
  finish: { flex: 1 },
});

export default memo(ResultsLayout);
