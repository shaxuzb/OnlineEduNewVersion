import { useCallback, useRef, useState } from "react";
import type { TextInput } from "react-native";

const emptyCode = (length: number) => Array<string>(length).fill("");

/**
 * Digits after `value` was typed or pasted into the box at `index`. One digit
 * replaces that box; several (SMS autofill, paste) fill the following ones.
 */
export const applyOtpInput = (
  digits: string[],
  value: string,
  index: number,
): string[] => {
  const typed = value.replace(/[^0-9]/g, "");
  const next = [...digits];
  if (typed.length <= 1) {
    next[index] = typed;
    return next;
  }
  [...typed].forEach((digit, offset) => {
    if (index + offset < next.length) next[index + offset] = digit;
  });
  return next;
};

/** One box per digit: moves the focus and reports the full code. */
export const useOtpInput = (
  onComplete?: (code: string) => void,
  length = 6,
) => {
  const [digits, setDigits] = useState(() => emptyCode(length));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const change = (value: string, index: number) => {
    const next = applyOtpInput(digits, value, index);
    setDigits(next);

    const added = value.replace(/[^0-9]/g, "").length;
    if (added > 0) {
      inputRefs.current[Math.min(index + added, length - 1)]?.focus();
    }

    const code = next.join("");
    if (added > 0 && code.length === length) onComplete?.(code);
  };

  const keyPress = (key: string, index: number) => {
    if (key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const clear = useCallback(() => {
    setDigits(emptyCode(length));
    inputRefs.current[0]?.focus();
  }, [length]);

  return { digits, code: digits.join(""), inputRefs, change, keyPress, clear };
};
