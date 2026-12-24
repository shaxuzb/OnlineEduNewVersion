import { afterEach, describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { Modal, Platform } from "react-native";
import { act, create, ReactTestRenderer } from "react-test-renderer";

// The host's own logic is under test, so the themed UI is replaced by stubs.
jest.mock("@/src/theme", () => ({ s: (value: number) => value }));
jest.mock("../dialog/Dialog", () => {
  const { Modal } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => (
      <Modal {...props}>{props.children as React.ReactNode}</Modal>
    ),
  };
});
jest.mock("../ui/Button", () => require("./testButtonStub"));
jest.mock("../ui/TextButton", () => require("./testButtonStub"));

import AlertHost from "./AlertHost";
import { alertService } from "./alertService";

const pressButton = (tree: ReactTestRenderer, label: string) => {
  const button = tree.root.find(
    (node) =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onPress === "function",
  );
  act(() => button.props.onPress());
};

const renderHost = () => {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = create(<AlertHost />);
  });
  return tree;
};

describe("AlertHost", () => {
  const originalOS = Platform.OS;

  afterEach(() => {
    Platform.OS = originalOS;
    jest.useRealTimers();
  });

  it("on iOS runs the action only once the dialog has closed", () => {
    Platform.OS = "ios";
    const onOk = jest.fn();
    const tree = renderHost();

    act(() => alertService.open({ title: "Chiqish", okText: "Chiqish", onOk }));
    pressButton(tree, "Chiqish");

    // Logging out while the modal is still closing crashes the app on iOS.
    expect(onOk).not.toHaveBeenCalled();
    expect(tree.root.findByType(Modal).props.visible).toBe(false);

    act(() => tree.root.findByType(Modal).props.onDismiss());

    expect(onOk).toHaveBeenCalledTimes(1);
    expect(tree.root.findAllByType(Modal)).toHaveLength(0);
  });

  it("on iOS still runs the action if the dialog never reports closing", () => {
    Platform.OS = "ios";
    jest.useFakeTimers();
    const onOk = jest.fn();
    const tree = renderHost();

    act(() => alertService.open({ okText: "OK", onOk }));
    pressButton(tree, "OK");
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(onOk).toHaveBeenCalledTimes(1);
  });

  it("keeps the dialog open with a spinner until the work is over", async () => {
    Platform.OS = "android";
    jest.useFakeTimers();
    let finish!: () => void;
    const work = jest.fn(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    const done = jest.fn();
    const onCancel = jest.fn();
    const tree = renderHost();

    act(() =>
      alertService.open({ okText: "OK", onOk: { work, done }, onCancel }),
    );
    pressButton(tree, "OK");
    pressButton(tree, "OK");
    pressButton(tree, "Bekor qilish");
    act(() => tree.root.findByType(Modal).props.onRequestClose());
    await act(async () => {
      await jest.advanceTimersByTimeAsync(100);
    });

    expect(work).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
    expect(tree.root.findByType(Modal).props.visible).toBe(true);

    await act(async () => finish());

    expect(done).toHaveBeenCalledTimes(1);
    expect(tree.root.findAllByType(Modal)).toHaveLength(0);
  });

  it("closes and reports work that failed", async () => {
    Platform.OS = "android";
    jest.useFakeTimers();
    const error = new Error("offline");
    const done = jest.fn();
    const failed = jest.fn();
    const tree = renderHost();

    act(() =>
      alertService.open({
        okText: "OK",
        onOk: { work: () => Promise.reject(error), done, failed },
      }),
    );
    pressButton(tree, "OK");
    await act(async () => {
      await jest.advanceTimersByTimeAsync(100);
    });

    expect(failed).toHaveBeenCalledWith(error);
    expect(done).not.toHaveBeenCalled();
    expect(tree.root.findAllByType(Modal)).toHaveLength(0);
  });

  it("on Android runs the action right away", () => {
    Platform.OS = "android";
    const onOk = jest.fn();
    const tree = renderHost();

    act(() => alertService.open({ okText: "OK", onOk }));
    pressButton(tree, "OK");

    expect(onOk).toHaveBeenCalledTimes(1);
  });
});
