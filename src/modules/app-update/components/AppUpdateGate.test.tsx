import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React from "react";
import { Linking, Modal } from "react-native";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { AppUpdate, checkForUpdate } from "../services/versionService";
import AppUpdateGate from "./AppUpdateGate";

// Only the flow is under test, so the themed UI is replaced by stubs.
jest.mock("@/src/theme", () => ({
  s: (value: number) => value,
  usePalette: () => ({ tones: { green: {} } }),
}));
jest.mock("@/src/components/dialog/Dialog", () => {
  const { Modal } =
    jest.requireActual<typeof import("react-native")>("react-native");
  return {
    __esModule: true,
    default: (props: Record<string, unknown>) => (
      <Modal {...props}>{props.children as React.ReactNode}</Modal>
    ),
  };
});
jest.mock("@/src/components/ui/Icon", () => () => null);
jest.mock("@/src/components/ui/AppText", () => "Text");
jest.mock("@/src/components/ui/Button", () =>
  require("@/src/components/alert/testButtonStub"),
);
jest.mock("@/src/components/ui/TextButton", () =>
  require("@/src/components/alert/testButtonStub"),
);
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("../services/versionService", () => ({ checkForUpdate: jest.fn() }));

const mockCheck = checkForUpdate as jest.MockedFunction<typeof checkForUpdate>;
const update: AppUpdate = {
  currentVersion: "1.0.35",
  latestVersion: "1.1.0",
  available: true,
  required: false,
  title: "Yangi versiya",
  message: "Yangilab oling",
  storeUrl: "https://apps.apple.com/us/app/x/id1",
};

const open = async (isReady = true) => {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(<AppUpdateGate isReady={isReady} />);
  });
  return tree;
};
const buttons = (tree: ReactTestRenderer, label: string) =>
  tree.root.findAll(
    (node) =>
      node.props.accessibilityLabel === label &&
      typeof node.props.onPress === "function",
  );
const press = (tree: ReactTestRenderer, label: string) =>
  act(async () => buttons(tree, label)[0].props.onPress());
const isVisible = (tree: ReactTestRenderer) =>
  tree.root.findAllByType(Modal).some((modal) => modal.props.visible);

describe("AppUpdateGate", () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  it("waits for the splash to finish", async () => {
    mockCheck.mockResolvedValue(update);
    const tree = await open(false);
    expect(isVisible(tree)).toBe(false);

    await act(async () => tree.update(<AppUpdateGate isReady />));
    expect(isVisible(tree)).toBe(true);
  });

  it("remembers a postponed optional update", async () => {
    mockCheck.mockResolvedValue(update);
    const tree = await open();
    await press(tree, "Keyinroq");

    expect(isVisible(tree)).toBe(false);
    expect(isVisible(await open())).toBe(false);
  });

  it("cannot dismiss a required update, even after opening the store", async () => {
    mockCheck.mockResolvedValue({ ...update, required: true });
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    const tree = await open();

    expect(buttons(tree, "Keyinroq")).toHaveLength(0);
    await act(async () => tree.root.findByType(Modal).props.onRequestClose());
    await press(tree, "Yangilash");

    expect(openURL).toHaveBeenCalledWith(update.storeUrl);
    expect(isVisible(tree)).toBe(true);
  });

  it("lets the app work when nothing is set or the check fails", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
    mockCheck.mockResolvedValue(null);
    expect(isVisible(await open())).toBe(false);

    mockCheck.mockRejectedValue(new Error("offline"));
    expect(isVisible(await open())).toBe(false);
  });
});
