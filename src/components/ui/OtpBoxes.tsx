import React, { memo, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useOtpInput } from "@/src/hooks/useOtpInput";
import { font, s, usePalette } from "@/src/theme";

type OtpBoxesProps = {
  otp: ReturnType<typeof useOtpInput>;
  disabled?: boolean;
  autoFocus?: boolean;
};

/** One box per digit of an SMS code. State comes from `useOtpInput`. */
const OtpBoxes = ({
  otp,
  disabled = false,
  autoFocus = true,
}: OtpBoxesProps) => {
  const palette = usePalette();
  const [focused, setFocused] = useState(-1);

  return (
    <View style={styles.row}>
      {otp.digits.map((digit, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            otp.inputRefs.current[index] = ref;
          }}
          accessibilityLabel={`Kodning ${index + 1}-raqami`}
          value={digit}
          onChangeText={(value) => otp.change(value, index)}
          onKeyPress={({ nativeEvent }) => otp.keyPress(nativeEvent.key, index)}
          onFocus={() => setFocused(index)}
          onBlur={() => setFocused(-1)}
          keyboardType="number-pad"
          // The first box takes the whole code from SMS autofill or a paste.
          maxLength={index === 0 ? otp.digits.length : 1}
          textContentType={index === 0 ? "oneTimeCode" : "none"}
          autoComplete={index === 0 ? "sms-otp" : "off"}
          autoFocus={autoFocus && index === 0}
          editable={!disabled}
          selectTextOnFocus
          maxFontSizeMultiplier={1.1}
          style={[
            styles.box,
            {
              color: palette.heading,
              backgroundColor: palette.field,
              borderColor:
                focused === index ? palette.primary : palette.fieldBorder,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: s(8) },
  box: {
    flex: 1,
    minWidth: 0,
    height: s(58),
    borderRadius: s(18),
    borderWidth: 2,
    padding: 0,
    textAlign: "center",
    fontFamily: font.bold,
    fontSize: s(24),
  },
});

export default memo(OtpBoxes);
