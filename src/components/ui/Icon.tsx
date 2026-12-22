import React, { memo } from "react";
import Svg, { Path } from "react-native-svg";
import { s } from "@/src/theme";
import { solidIcons, strokeIcons } from "./iconPaths";

export type IconName = keyof typeof strokeIcons | keyof typeof solidIcons;

type IconProps = {
  name: IconName;
  /** Design size at 390 wide. */
  size?: number;
  color: string;
  strokeWidth?: number;
};

const isSolid = (name: IconName): name is keyof typeof solidIcons =>
  name in solidIcons;

const Icon = ({ name, size = 20, color, strokeWidth = 2 }: IconProps) => (
  <Svg width={s(size)} height={s(size)} viewBox="0 0 24 24" fill="none">
    {isSolid(name) ? (
      <Path d={solidIcons[name]} fill={color} fillRule="evenodd" />
    ) : (
      <Path
        d={strokeIcons[name]}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )}
  </Svg>
);

export default memo(Icon);
