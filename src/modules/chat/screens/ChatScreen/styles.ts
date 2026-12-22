import { StyleSheet } from "react-native";
import { GUTTER, s } from "@/src/theme";

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: GUTTER, paddingTop: s(8), paddingBottom: s(18) },
  day: {
    alignSelf: "center",
    paddingHorizontal: s(14),
    paddingVertical: s(5),
    borderRadius: s(14),
    marginVertical: s(8),
  },
  unread: {
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    marginVertical: s(10),
  },
  unreadLine: { flex: 1, height: StyleSheet.hairlineWidth * 2, opacity: 0.4 },
  toBottom: { position: "absolute", right: GUTTER, bottom: s(96) },
  toBottomButton: {
    width: s(42),
    height: s(42),
    borderRadius: s(21),
    alignItems: "center",
    justifyContent: "center",
  },
  down: { transform: [{ rotate: "-90deg" }] },
  pressed: { transform: [{ scale: 0.92 }] },
  composer: { paddingHorizontal: GUTTER, paddingTop: s(6) },
});
