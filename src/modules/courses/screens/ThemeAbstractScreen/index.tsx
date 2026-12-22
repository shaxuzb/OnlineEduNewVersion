import React from "react";
import { StyleSheet, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Screen, useBottomInset } from "@/src/components/layout";
import ProtectedPdfViewer from "@/src/components/pdf/ProtectedPdfViewer";
import { RootStackParamList } from "@/src/navigation/rootTypes";
import { GUTTER, s, shadow, usePalette } from "@/src/theme";

type Props = NativeStackScreenProps<RootStackParamList, "ThemeAbstract">;

export default function ThemeAbstractScreen({ route }: Props) {
  const { themeId, mavzu } = route.params;
  const palette = usePalette();
  const bottomInset = useBottomInset();

  return (
    <Screen title="Konspekt" subtitle={mavzu.toString()}>
      <View style={[styles.page, { marginBottom: bottomInset + s(12) }]}>
        <View
          style={[
            styles.paper,
            {
              backgroundColor: palette.card,
              boxShadow: shadow(palette.shadow, 10, 24),
            },
          ]}
        >
          <ProtectedPdfViewer path={`themeabstract/${themeId}`} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, marginTop: s(18), marginHorizontal: GUTTER },
  paper: { flex: 1, borderRadius: s(24), overflow: "hidden" },
});
