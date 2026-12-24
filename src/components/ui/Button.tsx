import React, { memo } from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import LinearGradient from "@/src/components/ui/LinearGradient";
import {
  ButtonVariant,
  dropShadow,
  gloss,
  IllustrationName,
  s,
  usePalette,
} from "@/src/theme";
import AppText from "./AppText";
import Art from "./Art";
import Icon, { IconName } from "./Icon";
import PressableScale from "./PressableScale";

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  /** Picture before the title, in place of an icon. */
  art?: IllustrationName;
  /** Icon after the title. */
  trailingIcon?: IconName;
  /** `small` for a button inside a header. */
  size?: "regular" | "small";
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

const Button = ({
  title,
  onPress,
  variant = "primary",
  icon,
  art,
  trailingIcon,
  size = "regular",
  loading = false,
  disabled = false,
  style,
}: ButtonProps) => {
  const colors = usePalette().buttons[variant];
  const inactive = disabled || loading;
  const isSmall = size === "small";

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={[
        styles.host,
        isSmall && styles.small,
        !disabled && dropShadow(colors.glow, 9, 18, colors.gradient[1]),
        style,
      ]}
    >
      <LinearGradient
        colors={colors.gradient}
        style={[
          styles.fill,
          { boxShadow: gloss(colors.gloss) },
          disabled && !loading && styles.disabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors.text} />
        ) : (
          <View style={styles.row}>
            {art ? <Art name={art} size={30} /> : null}
            {icon ? (
              <Icon name={icon} color={colors.text} strokeWidth={2.4} />
            ) : null}
            <AppText
              size={isSmall ? 14.5 : 16}
              weight="bold"
              color={colors.text}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={styles.title}
            >
              {title}
            </AppText>
            {trailingIcon ? (
              <Icon name={trailingIcon} color={colors.text} strokeWidth={2.4} />
            ) : null}
          </View>
        )}
      </LinearGradient>
    </PressableScale>
  );
};

const HEIGHT = s(54);

const styles = StyleSheet.create({
  host: { height: HEIGHT, borderRadius: HEIGHT / 2 },
  fill: {
    flex: 1,
    borderRadius: HEIGHT / 2,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: s(14),
  },
  small: { height: s(40) },
  disabled: { opacity: 0.5 },
  row: { flexDirection: "row", alignItems: "center", gap: s(9) },
  title: { flexShrink: 1 },
});

export default memo(Button);
