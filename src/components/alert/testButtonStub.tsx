import React from "react";
import { Pressable } from "react-native";

/** Test stand-in for the themed buttons: only the label and the press. */
const ButtonStub = ({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) => <Pressable accessibilityLabel={title} onPress={onPress} />;

export default ButtonStub;
