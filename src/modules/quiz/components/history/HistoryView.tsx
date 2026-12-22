import type { UseQueryResult } from "@tanstack/react-query";
import React, { useCallback, useMemo } from "react";
import { FlatList, ListRenderItemInfo, StyleSheet, View } from "react-native";
import EmptyData from "@/src/components/feedback/EmptyData";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Floating from "@/src/components/ui/Floating";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import { s } from "@/src/theme";
import type {
  QuizResultHistoryItem,
  QuizResultHistoryResponse,
} from "@/src/types";
import { ResultCard } from "./ResultCard";
import { ResultStatus } from "./types";

interface HistoryViewProps {
  query: Pick<
    UseQueryResult<QuizResultHistoryResponse>,
    "data" | "isPending" | "isFetching" | "error" | "refetch"
  >;
  /** Overrides the test name that comes with the results. */
  title?: string;
  fallbackTitle: string;
  onOpenAttempt: (item: QuizResultHistoryItem) => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
};

const formatTime = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const HeroStat = ({ value, label }: { value: string; label: string }) => (
  <View style={styles.stat}>
    <AppText
      size={25}
      weight="bold"
      color="white"
      numberOfLines={1}
      adjustsFontSizeToFit
    >
      {value}
    </AppText>
    <AppText size={13.5} weight="semibold" color="white" numberOfLines={1}>
      {label}
    </AppText>
  </View>
);

/** Every attempt of one test, newest first, with a summary on top. */
export default function HistoryView({
  query,
  title,
  fallbackTitle,
  onOpenAttempt,
}: HistoryViewProps) {
  const contentStyle = useSheetContentStyle(11);
  const { data, isPending, isFetching, error, refetch } = query;

  // Newest first
  const items = useMemo<QuizResultHistoryItem[]>(() => {
    if (!Array.isArray(data) || data.length === 0) return [];
    return [...data].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [data]);

  // Everything in the summary is computed from the data.
  const stats = useMemo(() => {
    if (items.length === 0) {
      return {
        title: title ?? fallbackTitle,
        count: 0,
        highest: 0,
        average: 0,
        lastScore: 0,
        best: 0,
      };
    }
    const percents = items.map((i) => i.percent);
    const scores = items.map((i) => i.score);
    const sum = percents.reduce((a, b) => a + b, 0);
    return {
      title: title ?? items[0].testName ?? fallbackTitle,
      count: items.length,
      highest: Math.round(Math.max(...percents)),
      average: Math.round(sum / items.length),
      lastScore: items[0].score, // most recent attempt
      best: Math.max(...scores), // personal-best score (drives the amber icon)
    };
  }, [fallbackTitle, items, title]);

  const getStatus = useCallback(
    (score: number): ResultStatus => {
      if (score <= 0) return "fail";
      if (score === stats.best && stats.best > 0) return "best";
      return "pass";
    },
    [stats.best],
  );

  const keyExtractor = useCallback(
    (item: QuizResultHistoryItem) => String(item.id),
    [],
  );

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<QuizResultHistoryItem>) => (
      <Appear index={index}>
        <ResultCard
          date={formatDate(item.createdAt)}
          time={formatTime(item.createdAt)}
          score={item.score}
          maxScore={item.maxScore}
          percent={item.percent}
          status={getStatus(item.score)}
          onPress={() => onOpenAttempt(item)}
        />
      </Appear>
    ),
    [getStatus, onOpenAttempt],
  );

  const isLoading = isPending || (isFetching && items.length === 0);

  return (
    <Screen
      title="Natijalar tarixi"
      subtitle={stats.title}
      hero={
        <View style={styles.hero}>
          <View style={styles.stats}>
            <HeroStat value={String(stats.count)} label="Testlar" />
            <HeroStat value={`${stats.highest}%`} label="Eng yuqori" />
            <HeroStat value={`${stats.average}%`} label="O‘rtacha" />
            <HeroStat value={String(stats.lastScore)} label="So‘nggi ball" />
          </View>
          <Appear kind="pop" delay={120} style={styles.art}>
            <Floating>
              <Art name="trophy" size={128} />
            </Floating>
          </Appear>
        </View>
      }
    >
      {isLoading ? (
        <ListSkeleton rows={6} rowHeight={68} />
      ) : error ? (
        <ErrorData refetch={refetch} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListEmptyComponent={<EmptyData />}
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={9}
          removeClippedSubviews
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flexDirection: "row",
    minHeight: s(138),
    paddingLeft: s(22),
    paddingRight: s(14),
  },
  stats: {
    flex: 1,
    alignContent: "flex-start",
    paddingTop: s(10),
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: s(14),
    columnGap: s(14),
  },
  // Two in a row at any width: the pair can never wrap on a rounded pixel.
  stat: { flexBasis: "40%", flexGrow: 1 },
  art: { marginTop: -s(8) },
});
