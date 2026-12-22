import {
  useFocusEffect,
  useIsFocused,
  usePreventRemove,
  type NavigationProp,
} from "@react-navigation/native";
import { useCallback } from "react";
import { useScreenProtection } from "@/src/hooks/useScreenProtection";
import type { RootStackParamList } from "@/src/navigation/rootTypes";
import { confirmLeaveTest } from "../utils/testAlerts";

/**
 * Guards shared by every running test: screenshots are blocked while the
 * screen is focused, and leaving it always asks first.
 */
export const useTestSession = (
  navigation: NavigationProp<RootStackParamList>,
  options?: Parameters<typeof useScreenProtection>[0],
) => {
  const isFocused = useIsFocused();
  const setScreenProtectionEnabled = useScreenProtection(options);

  usePreventRemove(isFocused, ({ data }) => {
    confirmLeaveTest(() => navigation.dispatch(data.action));
  });

  useFocusEffect(
    useCallback(() => {
      setScreenProtectionEnabled(true);
      return () => setScreenProtectionEnabled(false);
    }, [setScreenProtectionEnabled]),
  );

  return useCallback(
    () => confirmLeaveTest(() => navigation.goBack()),
    [navigation],
  );
};
