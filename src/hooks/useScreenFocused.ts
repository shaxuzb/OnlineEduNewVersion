import { NavigationContext } from "@react-navigation/native";
import { useContext, useEffect, useState } from "react";

/**
 * Whether the screen around a component is in view. Unlike `useIsFocused` it
 * also works outside a navigator, where it is always true.
 */
export const useScreenFocused = () => {
  const navigation = useContext(NavigationContext);
  const [isFocused, setIsFocused] = useState(
    () => navigation?.isFocused() ?? true,
  );

  useEffect(() => {
    if (!navigation) return;
    const unsubscribeFocus = navigation.addListener("focus", () =>
      setIsFocused(true),
    );
    const unsubscribeBlur = navigation.addListener("blur", () =>
      setIsFocused(false),
    );
    return () => {
      unsubscribeFocus();
      unsubscribeBlur();
    };
  }, [navigation]);

  return isFocused;
};
