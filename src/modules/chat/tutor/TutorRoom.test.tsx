import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import React from "react";
import { Pressable } from "react-native";
import { act, create, ReactTestRenderer } from "react-test-renderer";

const mockAsk = jest.fn<(turns: unknown[]) => Promise<string>>();
jest.mock("@/src/services/ai/geminiClient", () => {
  class TutorError extends Error {
    code: string;
    constructor(code: string) {
      super(code);
      this.code = code;
    }
  }
  return { TutorError, askTutor: (turns: unknown[]) => mockAsk(turns) };
});
jest.mock("@/src/context/ThemeContext", () => ({
  useTheme: () => ({ isDark: false }),
}));
jest.mock("@/src/utils/devicePerformance", () => ({
  liteShadow: (value: string) => value,
}));
jest.mock("react-native-reanimated", () => ({
  __esModule: true,
  default: { View: require("react-native").View },
}));
jest.mock("../hooks/useComposerStyle", () => ({
  useComposerStyle: () => ({}),
}));
jest.mock("@/src/components/ui/Art", () => () => null);
jest.mock("@/src/components/ui/Icon", () => () => null);
jest.mock("@/src/components/ui/GradientSurface", () => "GradientSurface");
jest.mock("@/src/components/ui/MathAnswer", () => "MathAnswer");

import { TutorError } from "@/src/services/ai/geminiClient";
import TutorRoom from "./TutorRoom";
import { useTutorChat } from "./useTutorChat";

const Harness = () => <TutorRoom chat={useTutorChat()} />;

const press = async (tree: ReactTestRenderer, label: string) => {
  const target = tree.root.find(
    (node) =>
      node.type === Pressable &&
      node.findAll((child) => child.props.children === label).length > 0,
  );
  await act(async () => target.props.onPress());
};

let mounted: ReactTestRenderer | undefined;

const render = async () => {
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = create(<Harness />);
  });
  mounted = tree;
  return tree;
};

type Rendered = ReturnType<ReactTestRenderer["toJSON"]> | string;

const textOf = (node: Rendered): string => {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  return (node.children ?? []).map(textOf).join(" ");
};
const shown = (tree: ReactTestRenderer) => textOf(tree.toJSON());

describe("TutorRoom", () => {
  beforeEach(() => {
    // The list draws its rows in batches on a timer.
    jest.useFakeTimers();
    mockAsk.mockReset();
  });
  afterEach(() => {
    act(() => mounted?.unmount());
    jest.useRealTimers();
  });

  it("answers a starter question and draws its formula", async () => {
    mockAsk.mockResolvedValue("Qarang:\n$$\\frac{1}{2}$$");
    const tree = await render();
    await press(tree, "Xatomni top");
    expect(mockAsk.mock.calls[0][0]).toHaveLength(1);
    expect(shown(tree)).toContain("Qarang:");
    expect(tree.root.findByType("MathAnswer" as never).props).toMatchObject({
      math: "\\frac{1}{2}",
    });
    await press(tree, "Osonroq tushuntiring");
    expect(mockAsk.mock.calls[1][0]).toHaveLength(3);
  });

  it("keeps the question after an error and asks it again", async () => {
    mockAsk
      .mockRejectedValueOnce(new TutorError("limit"))
      .mockResolvedValueOnce("Mana javob");
    const tree = await render();
    await press(tree, "Xatomni top");
    expect(shown(tree)).toContain("bepul limiti tugadi");
    await press(tree, "Qayta urinish");
    expect(mockAsk.mock.calls[1][0]).toEqual(mockAsk.mock.calls[0][0]);
    expect(shown(tree)).toContain("Mana javob");
    expect(shown(tree)).not.toContain("bepul limiti tugadi");
  });
});
