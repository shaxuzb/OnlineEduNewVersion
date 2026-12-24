import React, {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import AppText from "@/src/components/ui/AppText";
import Button from "@/src/components/ui/Button";
import { useTheme } from "@/src/context/ThemeContext";
import { font, s, usePalette } from "@/src/theme";
import { buildMathKeyboardHtml } from "../utils/mathKeyboardHtml";
import { useTestStage } from "./sheet/TestStage";
import { liteShadow } from "@/src/utils/devicePerformance";

export interface MathKeyboardRef {
  open: (value: string, label: string) => void;
}

interface MathKeyboardProps {
  onChange: (value: string) => void;
}

type KeyboardMessage = {
  type: "ready" | "input" | "enter" | "error";
  value?: string;
  /** The opening it belongs to. */
  session?: number;
};

const MOVE = { duration: 240, easing: Easing.out(Easing.cubic) };
/** Rows of keys, the field and the header need at least this much. */
const MIN_HEIGHT = 380;
/** After this the plain text field takes over. */
const LOAD_TIMEOUT_MS = 8000;

const parseMessage = (data: string): KeyboardMessage | null => {
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

/**
 * Formula keyboard over the answer sheet. It is a layer of the test and stays
 * mounted: the page loads once, opens at once for every next answer, and the
 * test book above it keeps scrolling.
 */
const MathKeyboard = forwardRef<MathKeyboardRef, MathKeyboardProps>(
  ({ onChange }, ref) => {
    const palette = usePalette();
    const { isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const { compact, tall } = useTestStage();
    const webViewRef = useRef<WebView>(null);
    const [status, setStatus] = useState<"loading" | "ready" | "failed">(
      "loading",
    );
    const statusRef = useRef(status);
    // The plain field needs room above the phone's own keyboard.
    const height =
      status === "failed"
        ? tall
        : Math.max(compact, MIN_HEIGHT) + insets.bottom;
    const [active, setActive] = useState<{ label: string } | null>(null);
    const [plainValue, setPlainValue] = useState("");
    const valueRef = useRef("");
    // Counts openings: the last key may arrive after "Saqlash" on a slow phone,
    // and still belongs to the answer that was open.
    const sessionRef = useRef(0);
    const focusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isOpen = active !== null;
    const progress = useSharedValue(0);

    const html = useMemo(
      () =>
        buildMathKeyboardHtml({
          bg: palette.sheet[1],
          field: palette.field,
          border: palette.insetBorder,
          text: palette.text,
          accent: palette.primary,
          key: palette.card,
          onAccent: isDark ? palette.sheet[1] : "#FFFFFF",
          isDark,
        }),
      [isDark, palette],
    );

    const updateStatus = useCallback((next: "ready" | "failed") => {
      statusRef.current = next;
      setStatus(next);
    }, []);

    const showValue = useCallback((value: string) => {
      // On iOS the page can only focus its field while the web view itself
      // may take the focus.
      if (Platform.OS === "ios") webViewRef.current?.requestFocus();
      webViewRef.current?.injectJavaScript(
        `window.openField(${JSON.stringify(value)}, ${sessionRef.current}); true;`,
      );
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        open: (value, label) => {
          sessionRef.current += 1;
          valueRef.current = value;
          setPlainValue(value);
          setActive({ label });
          if (statusRef.current !== "ready") return;
          // Focused once it has slid in: a field that is still off screen
          // would make the page scroll to it.
          if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
          focusTimerRef.current = setTimeout(
            () => showValue(value),
            MOVE.duration,
          );
        },
      }),
      [showValue],
    );

    useEffect(
      () => () => {
        if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      },
      [],
    );

    const close = useCallback(() => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      if (statusRef.current === "ready") {
        webViewRef.current?.injectJavaScript("window.closeField(); true;");
      }
      setActive(null);
    }, []);

    useEffect(() => {
      progress.value = withTiming(isOpen ? 1 : 0, MOVE);
    }, [isOpen, progress]);

    useEffect(() => {
      if (status !== "loading") return;
      const timer = setTimeout(() => updateStatus("failed"), LOAD_TIMEOUT_MS);
      return () => clearTimeout(timer);
    }, [status, updateStatus]);

    // Back closes the keyboard first, then the sheet, then asks to leave.
    useEffect(() => {
      if (!isOpen) return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        close();
        return true;
      });
      return () => sub.remove();
    }, [close, isOpen]);

    const change = (value: string) => {
      valueRef.current = value;
      onChange(value);
    };

    const handleMessage = (event: WebViewMessageEvent) => {
      const message = parseMessage(event.nativeEvent.data);
      if (!message) return;
      if (message.type === "ready") {
        updateStatus("ready");
        if (isOpen) showValue(valueRef.current);
      } else if (message.type === "enter") {
        close();
      } else if (message.type === "input") {
        if (message.session === sessionRef.current) {
          change(message.value ?? "");
        }
      } else if (statusRef.current === "loading") {
        console.warn("Math keyboard failed to load:", message.value);
        updateStatus("failed");
      }
    };

    const layerStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: (1 - progress.value) * (height + 40) }],
    }));

    return (
      <Animated.View
        pointerEvents={isOpen ? "auto" : "none"}
        accessibilityElementsHidden={!isOpen}
        importantForAccessibility={isOpen ? "auto" : "no-hide-descendants"}
        style={[
          styles.layer,
          {
            height,
            backgroundColor: palette.sheet[1],
            paddingBottom: insets.bottom,
          },
          layerStyle,
        ]}
      >
        <View style={styles.header}>
          <AppText
            size={17}
            weight="bold"
            color="heading"
            numberOfLines={1}
            style={styles.title}
          >
            {active?.label ?? ""}
          </AppText>
          <Button
            title="Saqlash"
            size="small"
            icon="check"
            onPress={close}
            style={styles.done}
          />
        </View>
        {status === "failed" ? (
          <View style={styles.plain}>
            {isOpen ? (
              <TextInput
                autoFocus
                value={plainValue}
                onChangeText={(value) => {
                  setPlainValue(value);
                  change(value);
                }}
                onSubmitEditing={close}
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Javob"
                placeholder="Javobni kiriting"
                placeholderTextColor={palette.placeholder}
                selectionColor={palette.primary}
                keyboardAppearance={isDark ? "dark" : "light"}
                style={[
                  styles.input,
                  {
                    color: palette.text,
                    backgroundColor: palette.field,
                    borderColor: palette.primary,
                  },
                ]}
              />
            ) : null}
          </View>
        ) : (
          <View style={styles.fill}>
            <WebView
              ref={webViewRef}
              source={{ html }}
              onMessage={handleMessage}
              onError={() => updateStatus("failed")}
              // Android may stop the page to free memory: load it again.
              onRenderProcessGone={() => updateStatus("failed")}
              onContentProcessDidTerminate={() => updateStatus("failed")}
              style={[styles.fill, { backgroundColor: palette.sheet[1] }]}
              javaScriptEnabled
              keyboardDisplayRequiresUserAction={false}
              hideKeyboardAccessoryView
              scrollEnabled={false}
              // Android scales page text by the system font size; the keys and
              // the field have fixed sizes, so it would overflow them.
              textZoom={100}
              overScrollMode="never"
              originWhitelist={["*"]}
            />
            {status === "loading" ? (
              <View
                style={[styles.loading, { backgroundColor: palette.sheet[1] }]}
              >
                <ActivityIndicator size="large" color={palette.primary} />
              </View>
            ) : null}
          </View>
        )}
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
    borderTopLeftRadius: s(28),
    borderTopRightRadius: s(28),
    overflow: "hidden",
    boxShadow: liteShadow("0px -12px 34px 0px rgba(6, 18, 80, 0.26)"),
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(8),
    paddingLeft: s(20),
    paddingRight: s(14),
    paddingTop: s(12),
    paddingBottom: s(6),
  },
  title: { flex: 1 },
  done: { minWidth: s(110) },
  fill: { flex: 1 },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  plain: { flex: 1, paddingHorizontal: s(16), paddingTop: s(8) },
  input: {
    height: s(52),
    borderWidth: 1.5,
    borderRadius: s(16),
    paddingHorizontal: s(16),
    fontFamily: font.semibold,
    fontSize: s(17),
  },
});

export default memo(MathKeyboard);
