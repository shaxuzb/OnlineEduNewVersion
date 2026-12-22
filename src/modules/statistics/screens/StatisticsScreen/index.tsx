import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps, useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { memo, useCallback, useMemo } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import EmptyState from "@/src/components/feedback/EmptyState";
import ErrorData from "@/src/components/feedback/ErrorData";
import { Screen, useSheetContentStyle } from "@/src/components/layout";
import AppText from "@/src/components/ui/AppText";
import Appear from "@/src/components/ui/Appear";
import Art from "@/src/components/ui/Art";
import Floating from "@/src/components/ui/Floating";
import ListSkeleton from "@/src/components/ui/ListSkeleton";
import ProgressRing from "@/src/components/ui/ProgressRing";
import { useCurrentUserId } from "@/src/hooks/useQuiz";
import { useStatistics } from "@/src/hooks/useStatistics";
import { MainTabParamList } from "@/src/navigation/mainTabTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { getSubjectLook, s, usePalette } from "@/src/theme";
import { SubjectStatistic } from "@/src/types";
import SubjectStatRow from "../../components/SubjectStatRow";

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, "Statistika">,
  NativeStackScreenProps<RootStackParamList>
>;

function StatistikaScreen({ navigation }: Props) {
  const userId = useCurrentUserId();
  const palette = usePalette();
  const contentStyle = useSheetContentStyle(11);
  const {
    data: statistics,
    isLoading,
    isRefetching,
    isStale,
    error,
    refetch,
  } = useStatistics(userId ?? 0);

  // Back from a test: show the new result without a manual refresh.
  useFocusEffect(
    useCallback(() => {
      if (userId && isStale) void refetch();
    }, [isStale, refetch, userId]),
  );

  const subjects = useMemo(
    () => (Array.isArray(statistics) ? statistics : []),
    [statistics],
  );

  const overallProgress = useMemo(() => {
    if (subjects.length === 0) return 0;
    const totalPercent = subjects.reduce(
      (sum: number, stat: SubjectStatistic) => sum + stat.percent,
      0,
    );
    return Math.round(totalPercent / subjects.length);
  }, [subjects]);

  const handleRoutePress = useCallback(
    (item: SubjectStatistic) => {
      if (!userId) return;
      navigation.navigate("StatistikaDetail", {
        userId,
        subjectId: item.subjectId,
        subjectName: item.subjectName,
        subjectPercent: item.percent,
        subjectCode: item.subjectCode,
      });
    },
    [navigation, userId],
  );

  return (
    <Screen
      title="Statistika"
      back="none"
      hero={
        <View style={styles.hero}>
          <View style={styles.ring}>
            <ProgressRing
              size={146}
              percent={overallProgress}
              caption="Jarayonda"
            />
          </View>
          <Appear kind="pop" delay={120} style={styles.art}>
            <Floating>
              <Art name="chart" size={170} />
            </Floating>
          </Appear>
        </View>
      }
    >
      {isLoading ? (
        <ListSkeleton rows={4} rowHeight={84} />
      ) : error && subjects.length === 0 ? (
        <ErrorData refetch={refetch} />
      ) : subjects.length === 0 ? (
        <EmptyState
          art="chart"
          title="Statistika mavjud emas"
          description="Hozircha statistika ma'lumotlari yo'q. Testlarni yechib ko'ring."
        />
      ) : (
        <ScrollView
          contentContainerStyle={contentStyle}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
        >
          <View style={styles.header}>
            <AppText
              accessibilityRole="header"
              size={19}
              weight="bold"
              color="heading"
            >
              Fanlar bo‘yicha natijalar
            </AppText>
            <AppText size={14} weight="semibold" color="muted">
              {`${subjects.length} ta fan`}
            </AppText>
          </View>
          {subjects.map((stat, index) => (
            <Appear key={stat.subjectId} index={index}>
              <SubjectStatRow
                look={getSubjectLook(stat.subjectCode, stat.subjectName, index)}
                name={stat.subjectName}
                percent={stat.percent}
                correct={stat.correctSum}
                total={stat.totalSum}
                onPress={() => handleRoutePress(stat)}
              />
            </Appear>
          ))}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { height: s(174) },
  ring: { position: "absolute", left: s(24), top: s(12) },
  art: { position: "absolute", right: s(12), top: 0 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: s(4),
  },
});

export default memo(StatistikaScreen);
