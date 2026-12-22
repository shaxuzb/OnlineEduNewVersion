import React, { useCallback, useMemo } from "react";
import { Platform, View } from "react-native";
import {
  BottomTabBarProps,
  BottomTabNavigationOptions,
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppTabBar } from "@/src/components/tab-bar";
import Icon, { IconName } from "@/src/components/ui/Icon";
import { modalService } from "@/src/components/modals/modalService";
import { useAuth } from "@/src/context/AuthContext";
import { useAppIconBadge } from "@/src/hooks/useAppIconBadge";
import { useChatUnread } from "@/src/hooks/useChat";
import { useGeo } from "@/src/hooks/useGeo";
import { usePaymentNotificationCount } from "@/src/hooks/usePaymentNotificationCount";
import { useSession } from "@/src/hooks/useSession";
import EmptyScreen from "./EmptyScreen";
import { FREEZE_ON_BLUR } from "./freezeOnBlur";
import { savedScreens } from "@/src/modules/saved";
import { statisticsScreens } from "@/src/modules/statistics";
import { CoursesStackNavigator } from "./CoursesStackNavigator";
import { MainTabParamList } from "./mainTabTypes";
import { RootStackParamList } from "./rootTypes";

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { color: string; size: number };
type TabPressEvent = { preventDefault: () => void };

const CENTER_ROUTE: keyof MainTabParamList = "Payment";

const renderTabIcon = (name: IconName) =>
  function TabIcon({ color, size }: TabIconProps) {
    return <Icon name={name} size={size} color={color} />;
  };

const COURSES_ICON = renderTabIcon("grid");
const SAVE_ICON = renderTabIcon("bookmark");
const CHAT_ICON = renderTabIcon("chat");

const renderTabBar = (props: BottomTabBarProps) => (
  <AppTabBar {...props} centerRouteName={CENTER_ROUTE} />
);

const SCREEN_OPTIONS: BottomTabNavigationOptions = {
  headerShown: false,
  lazy: true,
  freezeOnBlur: FREEZE_ON_BLUR,
};

const SAVE_OPTIONS: BottomTabNavigationOptions = {
  tabBarLabel: "Saqlanganlar",
  tabBarIcon: SAVE_ICON,
};

const MainTabNavigator = React.memo(() => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isSuperAdmin, isAdmin } = useSession();
  const { plan } = useAuth();
  const { countryCode } = useGeo();
  const { data: unreadState } = useChatUnread();
  const unreadChatCount = unreadState?.totalUnreadMessages ?? 0;
  const { data: paymentNotificationCount = 0 } = usePaymentNotificationCount();

  useAppIconBadge(unreadChatCount + paymentNotificationCount);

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
          <Icon name="bars" size={size} color={color} />
          {showStatisticsCrown ? (
            <View style={{ position: "absolute", top: -6, right: -8 }}>
              <Icon name="crown" size={13} color="#F79D22" />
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
      navigation.navigate(isAdmin ? "AdminChats" : "Chat");
    },
    [isAdmin, navigation],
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
      screenOptions={SCREEN_OPTIONS}
      tabBar={renderTabBar}
    >
      <Tab.Screen
        name="Courses"
        component={CoursesStackNavigator}
        options={{ tabBarLabel: "Kurslar", tabBarIcon: COURSES_ICON }}
      />
      <Tab.Screen
        name="Statistika"
        getComponent={statisticsScreens.Statistika}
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
      <Tab.Screen
        name="Save"
        getComponent={savedScreens.Save}
        options={SAVE_OPTIONS}
      />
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
