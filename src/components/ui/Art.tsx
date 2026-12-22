import { Image, ImageStyle } from "expo-image";
import React, { memo } from "react";
import { StyleProp } from "react-native";
import { IllustrationName, illustrations, s } from "@/src/theme";

type ArtProps = {
  name: IllustrationName;
  /** Design size at 390 wide. The art is fitted inside this box. */
  size: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
};

/** 3D illustration, decoded once and shared by every screen. */
const Art = ({ name, size, height = size, style }: ArtProps) => (
  <Image
    source={illustrations[name]}
    contentFit="contain"
    cachePolicy="memory"
    accessible={false}
    pointerEvents="none"
    style={[{ width: s(size), height: s(height) }, style]}
  />
);

export default memo(Art);
