import React, { memo } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Icon from "@/src/components/ui/Icon";
import { font, s, usePalette } from "@/src/theme";

type SearchBoxProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
};

/** Search field with a button that clears it. */
const SearchBox = ({ value, onChangeText, placeholder }: SearchBoxProps) => {
  const palette = usePalette();
  return (
    <View
      style={[
        styles.box,
        { backgroundColor: palette.field, borderColor: palette.fieldBorder },
      ]}
    >
      <Icon name="search" size={20} color={palette.primary} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.placeholder}
        selectionColor={palette.primary}
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        maxFontSizeMultiplier={1.2}
        style={[styles.input, { color: palette.text }]}
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tozalash"
          hitSlop={12}
          onPress={() => onChangeText("")}
        >
          <Icon name="close" size={18} color={palette.muted} />
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  box: {
    height: s(50),
    borderRadius: s(25),
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: s(10),
    paddingHorizontal: s(16),
  },
  input: {
    flex: 1,
    height: "100%",
    padding: 0,
    fontFamily: font.medium,
    fontSize: s(15.5),
  },
});

export default memo(SearchBox);
