/**
 * iOS video player wrapper.
 *
 * Responsibilities:
 *  • GestureHandlerRootView  (single root for the whole player tree)
 *  • ScreenGuard – blur on screenshot / screen-record (race-condition safe)
 *  • Orientation lock on unmount
 *  • StatusBar fully hidden for immersive playback
 *
 * Safe-area insets are applied INSIDE VideoControls via useSafeAreaInsets()
 * so the controls respect the notch / home-indicator without adding black bars.
 */
import * as ScreenOrientation from "expo-screen-orientation";
import React, { useCallback } from "react";
import { StatusBar, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useScreenProtection } from "@/src/hooks/useScreenProtection";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import VideoPlayerCore from "../../components/VideoPlayerCore";

type Props = NativeStackScreenProps<RootStackParamList, "VideoPlayer">;

const VideoPlayerScreen = ({ navigation, route }: Props) => {
  const { lessonTitle, videoFileId } = route.params;

  const setGuard = useScreenProtection();

  useFocusEffect(
    useCallback(() => {
      setGuard(true);
      return () => {
        setGuard(false);
        ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT_UP,
        ).catch(console.warn);
      };
    }, [setGuard]),
  );

  const handleBack = useCallback(() => {
    setGuard(false);
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP,
    ).catch(console.warn);
    navigation.goBack();
  }, [navigation, setGuard]);

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar hidden translucent backgroundColor="transparent" />
      <VideoPlayerCore
        lessonTitle={lessonTitle}
        videoFileId={videoFileId}
        onBack={handleBack}
      />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
});

export default VideoPlayerScreen;
