import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { purchaseScreens } from "@/src/modules/purchases";
import { closeKeyboardOnRemove } from "./closeKeyboard";
import { PurchaseStackParamList } from "./purchaseTypes";

const Stack = createNativeStackNavigator<PurchaseStackParamList>();

export const PurchaseStack = React.memo(function PurchaseStack() {
  return (
    <Stack.Navigator
      screenListeners={closeKeyboardOnRemove}
      screenOptions={{
        animation: "ios_from_right",
        freezeOnBlur: false,
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="PurchaseScreen"
        getComponent={purchaseScreens.PurchaseScreen}
      />
      <Stack.Screen
        name="PurchasePrice"
        getComponent={purchaseScreens.PurchasePrice}
      />
      <Stack.Screen name="Checkout" getComponent={purchaseScreens.Checkout} />
      <Stack.Screen
        name="CreditCardScreen"
        getComponent={purchaseScreens.CreditCardScreen}
        options={{ animation: "slide_from_bottom" }}
      />
      <Stack.Screen
        name="OTPCardVerification"
        getComponent={purchaseScreens.OTPCardVerification}
        options={{ animation: "slide_from_bottom" }}
      />
    </Stack.Navigator>
  );
});
