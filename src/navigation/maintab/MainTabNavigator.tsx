import React, { useCallback, useMemo } from "react";
import { Platform, View } from "react-native";
import DeviceInfo from "react-native-device-info";
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import LinearGradient from "react-native-linear-gradient";
import { moderateScale } from "react-native-size-matters";
import { FontAwesome6, Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppTabBar, getTabBarOccupiedHeight } from "../../components/tab-bar";
import { modalService } from "../../components/modals/modalService";
import { useAuth } from "../../context/AuthContext";
import { useAppIconBadge } from "../../hooks/useAppIconBadge";
import { useChatUnread } from "../../hooks/useChat";
import { useGeo } from "../../hooks/useGeo";
import { usePaymentNotificationCount } from "../../hooks/usePaymentNotificationCount";
import { useSession } from "../../hooks/useSession";
import EmptyScreen from "../../screens/empty";
import SaveScreen from "../../screens/save/SaveScreen";
import StatistikaScreen from "../../screens/statistics/StatistikaScreen";
import { CoursesStackNavigator } from "../CoursesStackNavigator";
import { MainTabParamList } from "../mainTabTypes";
import { RootStackParamList } from "../rootTypes";

const Tab = createBottomTabNavigator<MainTabParamList>();
const isTablet = DeviceInfo.isTablet();

type IoniconName = React.ComponentProps<typeof Ionicons>["name"];
type TabIconProps = { color: string; size: number };
type TabPressEvent = { preventDefault: () => void };

const CENTER_ROUTE: keyof MainTabParamList = "Payment";

const renderIonicon = (name: IoniconName) =>
  function TabIcon({ color, size }: TabIconProps) {
    return <Ionicons name={name} size={size} color={color} />;
  };

const COURSES_ICON = renderIonicon("grid");
const SAVE_ICON = renderIonicon("bookmark");
const CHAT_ICON = renderIonicon("chatbubble-ellipses");

const renderTabBar = (props: BottomTabBarProps) => (
  <AppTabBar {...props} centerRouteName={CENTER_ROUTE} />
);

const renderSaveHeaderBackground = () => (
  <LinearGradient
    colors={["#3a5dde", "#5e84e6"]}
    start={{ x: 0.5, y: 1.0 }}
    end={{ x: 0.5, y: 0.0 }}
    style={{ flex: 1 }}
  />
);

const SAVE_OPTIONS: BottomTabNavigationOptions = {
  tabBarLabel: "Saqlanganlar",
  tabBarIcon: SAVE_ICON,
  headerTitle: "Saqlanganlar",
  headerShown: true,
  headerTitleAlign: "center",
  headerTintColor: "white",
  headerStyle: {
    backgroundColor: isTablet ? "#3a5dde" : undefined,
  },
  headerBackground: renderSaveHeaderBackground,
  headerTitleStyle: {
    fontSize: +moderateScale(18).toFixed(0),
  },
};

const MainTabNavigator = React.memo(() => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isSuperAdmin } = useSession();
  const { plan } = useAuth();
  const { countryCode } = useGeo();
  const { data: unreadState } = useChatUnread();
  const unreadChatCount = unreadState?.totalUnreadMessages ?? 0;
  const { data: paymentNotificationCount = 0 } = usePaymentNotificationCount();

  useAppIconBadge(unreadChatCount + paymentNotificationCount);

  const { bottom: bottomInset } = useSafeAreaInsets();

  // The tab bar floats over the scenes; this padding keeps every screen's
  // last row above it without each screen having to know about the bar.
  const screenOptions = useMemo<BottomTabNavigationOptions>(
    () => ({
      headerShown: false,
      lazy: true,
      freezeOnBlur: true,
      sceneStyle: { paddingBottom: getTabBarOccupiedHeight(bottomInset) },
    }),
    [bottomInset],
  );

  const hasStatisticsAccess = useMemo(
    () =>
      Boolean(
        plan?.plan.subscriptionFeatures.some(
          (item) => item.code === "STATISTICS",
        ),
      ),
    [plan],
  );

  // Kept as it was on each platform: Android hides the crown for super
  // admins, iOS always shows it when statistics are locked.
  const showStatisticsCrown =
    !hasStatisticsAccess && (Platform.OS === "ios" || !isSuperAdmin);

  const statisticsOptions = useMemo<BottomTabNavigationOptions>(
    () => ({
      tabBarLabel: "Statistika",
      tabBarIcon: ({ color, size }) => (
        <View>
          <Ionicons name="stats-chart" size={size} color={color} />
          {showStatisticsCrown ? (
            <View style={{ position: "absolute", top: -6, right: -8 }}>
              <FontAwesome6 name="crown" size={12} color="gold" />
            </View>
          ) : null}
        </View>
      ),
    }),
    [showStatisticsCrown],
  );

  const statisticsListeners = useMemo(
    () => ({
      tabPress: (event: TabPressEvent) => {
        if (!hasStatisticsAccess) {
          event.preventDefault();
          modalService.open();
        }
      },
    }),
    [hasStatisticsAccess],
  );

  const paymentListeners = useMemo(
    () => ({
      tabPress: (event: TabPressEvent) => {
        event.preventDefault();
        navigation.navigate("PurchaseGroup", { screen: "PurchaseScreen" });
      },
    }),
    [navigation],
  );

  const handleChatTabPress = useCallback(
    (event: TabPressEvent) => {
      event.preventDefault();
      navigation.navigate("Chat");
    },
    [navigation],
  );

  const chatOptions = useMemo<BottomTabNavigationOptions>(
    () => ({
      tabBarLabel: "Chat",
      tabBarIcon: CHAT_ICON,
      tabBarBadge: unreadChatCount > 0 ? unreadChatCount : undefined,
    }),
    [unreadChatCount],
  );

  const chatListeners = useMemo(
    () => ({ tabPress: handleChatTabPress }),
    [handleChatTabPress],
  );

  return (
    <Tab.Navigator
      detachInactiveScreens
      screenOptions={screenOptions}
      tabBar={renderTabBar}
    >
      <Tab.Screen
        name="Courses"
        component={CoursesStackNavigator}
        options={{ tabBarLabel: "Kurslar", tabBarIcon: COURSES_ICON }}
      />
      <Tab.Screen
        name="Statistika"
        component={StatistikaScreen}
        listeners={statisticsListeners}
        options={statisticsOptions}
      />
      {!isSuperAdmin && countryCode === "UZ" && (
        <Tab.Screen
          name="Payment"
          component={EmptyScreen}
          listeners={paymentListeners}
          options={{ tabBarLabel: "Sotib olish" }}
        />
      )}
      <Tab.Screen name="Save" component={SaveScreen} options={SAVE_OPTIONS} />
      <Tab.Screen
        name="ChatTab"
        component={EmptyScreen}
        listeners={chatListeners}
        options={chatOptions}
      />
    </Tab.Navigator>
  );
});

export default MainTabNavigator;
