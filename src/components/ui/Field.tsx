import React, { forwardRef, useState } from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import { font, s, usePalette } from "@/src/theme";
import AppText from "./AppText";
import Icon, { IconName } from "./Icon";

type FieldProps = Omit<TextInputProps, "style"> & {
  label: string;
  icon: IconName;
  error?: string | false | null;
  /** Hides the text and adds the show button. */
  password?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Labelled text input with an icon and its own error line. */
const Field = forwardRef<TextInput, FieldProps>(function Field(
  { label, icon, error, password, containerStyle, onFocus, onBlur, ...rest },
  ref,
) {
  const palette = usePalette();
  const [isFocused, setIsFocused] = useState(false);
  const [isHidden, setIsHidden] = useState(true);
  const borderColor = error
    ? palette.danger
    : isFocused
      ? palette.primary
      : palette.fieldBorder;

  return (
    <View style={containerStyle}>
      <AppText size={14} weight="semibold" style={styles.label}>
        {label}
      </AppText>
      <View
        style={[styles.box, { backgroundColor: palette.field, borderColor }]}
      >
        <LinearGradient colors={palette.iconChip} style={styles.icon}>
          <Icon name={icon} color={palette.primary} />
        </LinearGradient>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          placeholderTextColor={palette.placeholder}
          selectionColor={palette.primary}
          maxFontSizeMultiplier={1.2}
          {...rest}
          secureTextEntry={password ? isHidden : rest.secureTextEntry}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: palette.text }]}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isHidden ? "Parolni ko‘rsatish" : "Parolni yashirish"
            }
            hitSlop={12}
            onPress={() => setIsHidden((hidden) => !hidden)}
          >
            <Icon
              name={isHidden ? "eye" : "eyeOff"}
              size={21}
              color={palette.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText
          size={13}
          weight="semibold"
          color={palette.danger}
          accessibilityLiveRegion="polite"
          style={styles.error}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  label: { marginLeft: s(6), marginBottom: s(7) },
  box: {
    height: s(54),
    borderRadius: s(20),
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: s(11),
    paddingLeft: s(6),
    paddingRight: s(16),
  },
  icon: {
    width: s(40),
    height: s(40),
    borderRadius: s(15),
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    padding: 0,
    fontFamily: font.medium,
    fontSize: s(16),
  },
  error: { marginTop: s(5), marginLeft: s(6) },
});

export default Field;
