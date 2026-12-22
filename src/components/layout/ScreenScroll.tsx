import React, { forwardRef } from "react";
import { ScrollView, ScrollViewProps } from "react-native";
import { useSheetContentStyle } from "./useSheetContentStyle";

/** Scrolling content of a sheet, with the standard paddings. */
const ScreenScroll = forwardRef<ScrollView, ScrollViewProps>(
  function ScreenScroll({ contentContainerStyle, ...rest }, ref) {
    const contentStyle = useSheetContentStyle();
    return (
      <ScrollView
        ref={ref}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        {...rest}
        contentContainerStyle={[contentStyle, contentContainerStyle]}
      />
    );
  },
);

export default ScreenScroll;
