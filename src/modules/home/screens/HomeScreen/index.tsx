import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale } from "react-native-size-matters";
import {
  CompositeNavigationProp,
  useNavigation,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useResponsiveLayout } from "@/src/hooks/useResponsiveLayout";
import { CoursesStackParamList } from "@/src/navigation/coursesTypes";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { useTheme } from "@/src/context/ThemeContext";
import { radius, space, useBrandPalette } from "@/src/theme";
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

const HORIZONTAL_PADDING = space.lg;
const GRID_GAP = space.md;
const RING_MIN_SIZE = 116;
const RING_MAX_SIZE = 210;

const HomeScreen = () => {
  const navigation = useNavigation<HomeNavigation>();
  const palette = useBrandPalette();
  const { theme } = useTheme();
  const canvas = theme.colors.background;
  const insets = useSafeAreaInsets();
  const { contentWidth, gridColumns, isCompact } = useResponsiveLayout();
  const { subjects, overallProgress, isLoading, isError, refetch } =
    useHomeSubjects();
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);

  useEffect(() => {
    if (isError) {
      Alert.alert("Xatolik", "Ma'lumotlarni yuklashda xatolik yuz berdi.");
    }
  }, [isError]);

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

  const innerWidth = contentWidth - HORIZONTAL_PADDING * 2;
  const cardWidth = Math.floor(
    (innerWidth - GRID_GAP * (gridColumns - 1)) / gridColumns,
  );
  const ringSize = Math.min(
    RING_MAX_SIZE,
    Math.max(RING_MIN_SIZE, innerWidth * 0.37),
  );
  const badgeSize = isCompact ? 40 : Math.min(moderateScale(46), 56);
  const columnStyle = {
    width: contentWidth,
    paddingHorizontal: HORIZONTAL_PADDING,
  };

  return (
    <View style={[styles.root, { backgroundColor: canvas }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isPullRefreshing}
            onRefresh={handleRefresh}
            tintColor={palette.onBrand}
            colors={[palette.subjects.blue.solid]}
            progressViewOffset={Platform.OS === "android" ? insets.top : 0}
          />
        }
      >
        <LinearGradient
          colors={palette.headerGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: insets.top + space.xs,
            paddingBottom: SHEET_OVERLAP + space.xl,
          }}
        >
          {/* Keeps the area revealed by an iOS over-scroll blue, not white. */}
          <View
            pointerEvents="none"
            style={[
              styles.overscrollFill,
              { backgroundColor: palette.headerGradient[0] },
            ]}
          />
          <View style={[styles.column, columnStyle]}>
            <HomeTopBar
              palette={palette}
              onProfilePress={handleProfilePress}
              onNotificationsPress={handleNotificationsPress}
            />
            {isError ? null : (
              <View style={styles.hero}>
                <View style={styles.heroList}>
                  <SubjectProgressList
                    subjects={subjects}
                    isLoading={isLoading}
                    palette={palette}
                    badgeSize={badgeSize}
                  />
                </View>
                <OverallProgress
                  percent={overallProgress}
                  isLoading={isLoading}
                  size={ringSize}
                  palette={palette}
                />
              </View>
            )}
          </View>
        </LinearGradient>

        <View
          style={[
            styles.sheet,
            { backgroundColor: canvas, marginTop: -SHEET_OVERLAP },
          ]}
        >
          <View style={[styles.column, columnStyle]}>
            <CoursesSection
              subjects={subjects}
              isLoading={isLoading}
              isError={isError}
              onRetry={handleRetry}
              onSubjectPress={handleSubjectPress}
              palette={palette}
              cardWidth={cardWidth}
              gap={GRID_GAP}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: space.xxl,
  },
  overscrollFill: {
    position: "absolute",
    top: -1000,
    left: 0,
    right: 0,
    height: 1000,
  },
  column: {
    alignSelf: "center",
  },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: space.lg,
    gap: space.md,
  },
  heroList: {
    flex: 1,
  },
  sheet: {
    flexGrow: 1,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: space.xl,
  },
});

export default React.memo(HomeScreen);
