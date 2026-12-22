import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import { authScreens } from "@/src/modules/auth";
import type { AuthStackParamList } from "./authTypes";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthStackNavigator = React.memo(function AuthStackNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: "slide_from_right" }}
    >
      <Stack.Screen name="Login" getComponent={authScreens.Login} />
      <Stack.Screen name="Register" getComponent={authScreens.Register} />
      <Stack.Screen
        name="ResetPassword"
        getComponent={authScreens.ResetPassword}
      />
    </Stack.Navigator>
  );
});
