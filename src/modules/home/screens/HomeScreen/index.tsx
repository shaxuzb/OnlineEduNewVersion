import React, { useCallback, useMemo, useState } from "react";
import {
  Animated,
  Platform,
  RefreshControl,
  StyleSheet,
  useAnimatedValue,
  View,
} from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CompositeNavigationProp,
  useNavigation,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useBottomInset } from "@/src/components/layout";
import { useResponsiveLayout } from "@/src/hooks/useResponsiveLayout";
import { CoursesStackParamList } from "@/src/navigation/coursesTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { GUTTER, radius, s, usePalette } from "@/src/theme";
import CoursesSection from "../../components/CoursesSection";
import HomeTopBar from "../../components/HomeTopBar";
import OverallProgress from "../../components/OverallProgress";
import SubjectProgressList from "../../components/SubjectProgressList";
import { SHEET_OVERLAP } from "../../constants/layout";
import { HomeSubject, useHomeSubjects } from "../../hooks/useHomeSubjects";

type HomeNavigation = CompositeNavigationProp<
  NativeStackNavigationProp<CoursesStackParamList, "CoursesList">,
  NativeStackNavigationProp<RootStackParamList>
>;

const GRID_GAP = s(12);

const HomeScreen = () => {
  const navigation = useNavigation<HomeNavigation>();
  const palette = usePalette();
  const bottomInset = useBottomInset();
  const insets = useSafeAreaInsets();
  const { contentWidth, gridColumns } = useResponsiveLayout();
  const { subjects, overallProgress, isLoading, isError, refetch } =
    useHomeSubjects();
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const scrollY = useAnimatedValue(0);
  const statusBarHeight = insets.top;

  const handleScroll = useMemo(
    () =>
      Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: true,
      }),
    [scrollY],
  );

  // Fades in only once content starts sliding under the status bar, so the
  // header gradient stays seamless at rest.
  const backdropStyle = useMemo(
    () => ({
      opacity: scrollY.interpolate({
        inputRange: [0, Math.max(1, statusBarHeight)],
        outputRange: [0, 1],
        extrapolate: "clamp",
      }),
    }),
    [scrollY, statusBarHeight],
  );

  const handleRefresh = useCallback(async () => {
    setIsPullRefreshing(true);
    try {
      await refetch();
    } finally {
      setIsPullRefreshing(false);
    }
  }, [refetch]);

  const handleRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const handleSubjectPress = useCallback(
    (subject: HomeSubject) => {
      navigation.navigate("SubjectScreen", {
        subjectId: subject.subjectId,
        percent: subject.percent,
        subjectName: subject.subjectName,
        subjectCode: subject.subjectCode,
      });
    },
    [navigation],
  );

  const handleProfilePress = useCallback(() => {
    navigation.navigate("Profile");
  }, [navigation]);

  const handleNotificationsPress = useCallback(() => {
    navigation.navigate("News");
  }, [navigation]);

  const cardWidth = Math.floor(
    (contentWidth - GUTTER * 2 - GRID_GAP * (gridColumns - 1)) / gridColumns,
  );

  return (
    <View style={[styles.root, { backgroundColor: palette.sheet[1] }]}>
      <Animated.ScrollView
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isPullRefreshing}
            onRefresh={handleRefresh}
            tintColor="#FFFFFF"
            colors={[palette.primary]}
            progressViewOffset={Platform.OS === "android" ? insets.top : 0}
          />
        }
      >
        <LinearGradient
          colors={palette.header}
          start={{ x: 0.35, y: 0 }}
          end={{ x: 0.65, y: 1 }}
          style={{
            paddingTop: insets.top + s(2),
            paddingBottom: SHEET_OVERLAP + s(18),
          }}
        >
          {/* Keeps the area revealed by an iOS over-scroll blue, not white. */}
          <View
            pointerEvents="none"
            style={[
              styles.overscrollFill,
              { backgroundColor: palette.header[0] },
            ]}
          />
          <View style={[styles.column, { width: contentWidth }]}>
            <HomeTopBar
              onProfilePress={handleProfilePress}
              onNotificationsPress={handleNotificationsPress}
            />
            {isError ? null : (
              <View style={styles.hero}>
                <View style={styles.heroList}>
                  <SubjectProgressList
                    subjects={subjects}
                    isLoading={isLoading}
                  />
                </View>
                <OverallProgress
                  percent={overallProgress}
                  isLoading={isLoading}
                />
              </View>
            )}
          </View>
        </LinearGradient>

        <LinearGradient
          colors={palette.sheet}
          style={[styles.sheet, { paddingBottom: bottomInset + s(28) }]}
        >
          <View
            style={[styles.column, styles.courses, { width: contentWidth }]}
          >
            <CoursesSection
              subjects={subjects}
              isLoading={isLoading}
              isError={isError}
              onRetry={handleRetry}
              onSubjectPress={handleSubjectPress}
              cardWidth={cardWidth}
              gap={GRID_GAP}
            />
          </View>
        </LinearGradient>
      </Animated.ScrollView>
      {/* Content scrolls under the status bar; this keeps the icons on blue. */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.statusBarBackdrop,
          {
            height: statusBarHeight,
            backgroundColor: palette.header[1],
          },
          backdropStyle,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  statusBarBackdrop: { position: "absolute", top: 0, left: 0, right: 0 },
  overscrollFill: {
    position: "absolute",
    top: -1000,
    left: 0,
    right: 0,
    height: 1000,
  },
  column: { alignSelf: "center" },
  courses: { paddingHorizontal: GUTTER },
  hero: {
    flexDirection: "row",
    paddingHorizontal: GUTTER,
    marginTop: s(14),
    gap: s(16),
  },
  heroList: { flex: 1 },
  sheet: {
    flexGrow: 1,
    marginTop: -SHEET_OVERLAP,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: s(16),
  },
});

export default React.memo(HomeScreen);
