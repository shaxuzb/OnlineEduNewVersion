import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { closeKeyboardOnLeave } from "./closeKeyboard";
import { FREEZE_ON_BLUR } from "./freezeOnBlur";
import { useSession } from "@/src/hooks/useSession";
import { adminScreens } from "@/src/modules/admin";
import { chatScreens } from "@/src/modules/chat";
import { coursesScreens } from "@/src/modules/courses";
import { newsScreens } from "@/src/modules/news";
import { profileScreens } from "@/src/modules/profile";
import { quizScreens } from "@/src/modules/quiz";
import { statisticsScreens } from "@/src/modules/statistics";
import { videoPlayerScreens } from "@/src/modules/video-player";
import MainTabNavigator from "./MainTabNavigator";
import { PurchaseStack } from "./PurchaseStack";
import type { RootStackParamList } from "./rootTypes";

const Stack = createNativeStackNavigator<RootStackParamList>();

export const MainStackNavigator = React.memo(function MainStackNavigator() {
  const { isAdmin } = useSession();

  return (
    <Stack.Navigator
      screenListeners={closeKeyboardOnLeave}
      screenOptions={{
        animation: "ios_from_right",
        freezeOnBlur: FREEZE_ON_BLUR,
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Chat" getComponent={chatScreens.Chat} />
      {isAdmin ? (
        <Stack.Group>
          <Stack.Screen
            name="AdminChats"
            getComponent={adminScreens.AdminChats}
          />
          <Stack.Screen name="AdminChat" getComponent={chatScreens.AdminChat} />
          <Stack.Screen
            name="AdminUser"
            getComponent={adminScreens.AdminUser}
          />
          <Stack.Screen
            name="AdminGrantPlan"
            getComponent={adminScreens.AdminGrantPlan}
          />
        </Stack.Group>
      ) : null}
      <Stack.Screen name="News" getComponent={newsScreens.News} />
      <Stack.Screen
        name="StatistikaDetail"
        getComponent={statisticsScreens.StatistikaDetail}
      />
      <Stack.Screen
        name="StatistikaDetailTest"
        getComponent={statisticsScreens.StatistikaDetailTest}
      />
      <Stack.Screen
        name="LessonDetail"
        getComponent={coursesScreens.LessonDetail}
      />
      <Stack.Screen
        name="ThemeAbstract"
        getComponent={coursesScreens.ThemeAbstract}
      />
      <Stack.Screen
        name="VideoPlayer"
        getComponent={videoPlayerScreens.VideoPlayer}
      />
      <Stack.Screen name="QuizScreen" getComponent={quizScreens.QuizScreen} />
      <Stack.Screen name="QuizResults" getComponent={quizScreens.QuizResults} />
      <Stack.Screen
        name="QuizSolution"
        getComponent={quizScreens.QuizSolution}
      />
      <Stack.Screen
        name="QuizResultsHistorySertificate"
        getComponent={quizScreens.QuizResultsHistorySertificate}
        options={{ animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="QuizScreenSertificate"
        getComponent={quizScreens.QuizScreenSertificate}
      />
      <Stack.Screen
        name="QuizResultsSertificate"
        getComponent={quizScreens.QuizResultsSertificate}
      />
      <Stack.Screen
        name="QuizSolutionSertificate"
        getComponent={quizScreens.QuizSolutionSertificate}
      />
      <Stack.Screen
        name="MockQuizScreen"
        getComponent={quizScreens.MockQuizScreen}
      />
      <Stack.Screen
        name="MockQuizResults"
        getComponent={quizScreens.MockQuizResults}
      />
      <Stack.Screen
        name="MockQuizSolution"
        getComponent={quizScreens.MockQuizSolution}
      />
      <Stack.Screen
        name="MockQuizResultsHistory"
        getComponent={quizScreens.MockQuizResultsHistory}
      />
      <Stack.Screen
        name="Profile"
        getComponent={profileScreens.Profile}
        options={{ animation: "ios_from_left" }}
      />
      <Stack.Screen
        name="PersonalInfo"
        getComponent={profileScreens.PersonalInfo}
      />
      <Stack.Screen
        name="PaymentOrders"
        getComponent={profileScreens.PaymentOrders}
      />
      <Stack.Screen name="PurchaseGroup" component={PurchaseStack} />
    </Stack.Navigator>
  );
});
