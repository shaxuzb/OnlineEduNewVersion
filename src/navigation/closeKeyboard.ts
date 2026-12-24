import { Keyboard } from "react-native";
import { KeyboardController } from "react-native-keyboard-controller";

/**
 * Hides the phone's keyboard whoever holds it. `Keyboard.dismiss` knows only
 * React Native's own fields; the native call reaches everything else.
 */
export const closeKeyboard = () => {
  Keyboard.dismiss();
  void KeyboardController.dismiss();
};

type TransitionEvent = { data?: { closing?: boolean } };

/**
 * On iOS the keyboard belongs to the window, not to the screen: going back
 * from a chat with the keyboard up left it over the next screen. It closes as
 * soon as a screen is removed, or starts to move away under a swipe.
 */
export const closeKeyboardOnLeave = {
  beforeRemove: closeKeyboard,
  transitionStart: (event: TransitionEvent) => {
    if (event.data?.closing) closeKeyboard();
  },
};

/** For stacks whose next screen may focus its own field while it opens. */
export const closeKeyboardOnRemove = { beforeRemove: closeKeyboard };
