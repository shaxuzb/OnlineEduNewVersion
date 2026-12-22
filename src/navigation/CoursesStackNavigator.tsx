import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { coursesScreens } from "@/src/modules/courses";
import { homeScreens } from "@/src/modules/home";
import type { CoursesStackParamList } from "./coursesTypes";

const Stack = createNativeStackNavigator<CoursesStackParamList>();

export const CoursesStackNavigator = React.memo(
  function CoursesStackNavigator() {
    return (
      <Stack.Navigator
        screenOptions={{ animation: "ios_from_right", headerShown: false }}
      >
        <Stack.Screen
          name="CoursesList"
          getComponent={homeScreens.CoursesList}
        />
        <Stack.Screen
          name="SubjectScreen"
          getComponent={coursesScreens.SubjectScreen}
        />
      </Stack.Navigator>
    );
  },
);
