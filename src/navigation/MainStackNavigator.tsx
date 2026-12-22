import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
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
  return (
    <Stack.Navigator
      screenOptions={{
        animation: "ios_from_right",
        freezeOnBlur: true,
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Chat" getComponent={chatScreens.Chat} />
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
