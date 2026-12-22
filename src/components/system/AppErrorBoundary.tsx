import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { reloadAppAsync } from "expo";
import { subscribeToFatalErrors } from "@/src/utils/globalErrorHandler";

type Props = { children: React.ReactNode };
type State = { error: Error | null };

/**
 * Root safety net. A render error or a fatal JS error shows this screen
 * instead of closing the app. It sits outside every provider, so it uses
 * only plain React Native views and fixed colors.
 */
export default class AppErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };
  private unsubscribe?: () => void;

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidMount() {
    this.unsubscribe = subscribeToFatalErrors((error) =>
      this.setState({ error }),
    );
  }

  componentWillUnmount() {
    this.unsubscribe?.();
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[AppErrorBoundary]", error, info.componentStack);
  }

  private handleRestart = () => {
    reloadAppAsync("AppErrorBoundary restart").catch(() =>
      this.setState({ error: null }),
    );
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <View style={styles.container}>
        <Text style={styles.title}>Nimadir xato ketdi</Text>
        <Text style={styles.text}>
          Ilovada kutilmagan xatolik yuz berdi. Iltimos, ilovani qayta ishga
          tushiring.
        </Text>
        {__DEV__ ? (
          <Text style={styles.details} numberOfLines={6}>
            {this.state.error.message}
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          onPress={this.handleRestart}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Qayta ishga tushirish</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    backgroundColor: "#2A39C5",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  text: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
  },
  details: {
    color: "#FFD7D7",
    fontSize: 12,
    marginBottom: 24,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  pressed: { opacity: 0.8 },
  buttonText: { color: "#2A39C5", fontSize: 16, fontWeight: "700" },
});
