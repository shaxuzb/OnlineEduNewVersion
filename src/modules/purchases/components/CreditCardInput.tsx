import { useEffect, useRef } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import Field from "@/src/components/ui/Field";
import { s } from "@/src/theme";

interface Props {
  autoFocus?: boolean;
  labels?: { number: string; expire: string };
  placeholders?: { number: string; expire: string };
  values: { number: string; expire: string };
  errors?: { number?: string; expire?: string };
  touched?: { number?: boolean; expire?: boolean };
  onChangeField: (field: "number" | "expire", value: string) => void;
  handleBlur?: (field: string) => void;
  onSubmit?: () => void;
}

/** "8600123412341234" → "8600 1234 1234 1234". */
export const formatCardNumber = (text: string) =>
  text
    .replace(/\D/g, "")
    .replace(/(.{4})/g, "$1 ")
    .trim()
    .slice(0, 19);

/** "1227" → "12/27". */
export const formatExpire = (text: string) => {
  const cleaned = text.replace(/\D/g, "");
  return cleaned.length >= 3
    ? `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`
    : cleaned;
};

/** Card number and expiry fields. A full number moves on to the expiry. */
const CreditCardInput = ({
  autoFocus,
  labels = { number: "Karta raqami", expire: "Amal qilish muddati" },
  placeholders = { number: "0000 0000 0000 0000", expire: "OO/YY" },
  values,
  errors,
  touched,
  onChangeField,
  handleBlur,
  onSubmit,
}: Props) => {
  const numberInput = useRef<TextInput>(null);
  const expireInput = useRef<TextInput>(null);

  useEffect(() => {
    if (autoFocus) numberInput.current?.focus();
  }, [autoFocus]);

  return (
    <View style={styles.fields}>
      <Field
        ref={numberInput}
        label={labels.number}
        icon="card"
        keyboardType="number-pad"
        placeholder={placeholders.number}
        value={values.number}
        onChangeText={(text) => {
          const next = formatCardNumber(text);
          onChangeField("number", next);
          if (next.length === 19) expireInput.current?.focus();
        }}
        onBlur={() => handleBlur?.("number")}
        error={touched?.number && errors?.number}
        autoComplete="cc-number"
        textContentType="creditCardNumber"
        autoCorrect={false}
        maxLength={19}
      />
      <Field
        ref={expireInput}
        label={labels.expire}
        icon="calendar"
        keyboardType="number-pad"
        placeholder={placeholders.expire}
        value={values.expire}
        onChangeText={(text) => onChangeField("expire", formatExpire(text))}
        onBlur={() => handleBlur?.("expire")}
        error={touched?.expire && errors?.expire}
        autoComplete="cc-exp"
        autoCorrect={false}
        maxLength={5}
        returnKeyType="done"
        onSubmitEditing={onSubmit}
        containerStyle={styles.expire}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  fields: { gap: s(15) },
  expire: { width: s(200) },
});

export default CreditCardInput;
