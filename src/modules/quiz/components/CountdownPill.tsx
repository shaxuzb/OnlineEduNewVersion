import React, { memo } from "react";
import { useTestCountdown } from "../hooks/useTestCountdown";
import { formatClock } from "../utils/answerKeys";
import HeaderPill from "./HeaderPill";

type CountdownPillProps = Parameters<typeof useTestCountdown>[0];

/** Time left. It ticks here alone, so the test and its answers never redraw. */
const CountdownPill = (props: CountdownPillProps) => {
  const time = formatClock(useTestCountdown(props));
  return (
    <HeaderPill
      icon="clock"
      label={time}
      accessibilityLabel={`Qolgan vaqt ${time}`}
    />
  );
};

export default memo(CountdownPill);
