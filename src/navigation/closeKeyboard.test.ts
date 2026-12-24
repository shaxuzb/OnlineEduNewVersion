import { Keyboard } from "react-native";
import { KeyboardController } from "react-native-keyboard-controller";
import { closeKeyboardOnLeave, closeKeyboardOnRemove } from "./closeKeyboard";

jest.mock("react-native", () => ({ Keyboard: { dismiss: jest.fn() } }));
jest.mock("react-native-keyboard-controller", () => ({
  KeyboardController: { dismiss: jest.fn().mockResolvedValue(undefined) },
}));

const expectClosed = (times: number) => {
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(times);
  expect(KeyboardController.dismiss).toHaveBeenCalledTimes(times);
};

describe("closing the keyboard with its screen", () => {
  beforeEach(() => jest.clearAllMocks());

  it("closes when a screen is removed", () => {
    closeKeyboardOnLeave.beforeRemove();
    closeKeyboardOnRemove.beforeRemove();
    expectClosed(2);
  });

  it("closes when a back swipe starts, not when a screen opens", () => {
    closeKeyboardOnLeave.transitionStart({ data: { closing: false } });
    expectClosed(0);
    closeKeyboardOnLeave.transitionStart({ data: { closing: true } });
    expectClosed(1);
  });
});
