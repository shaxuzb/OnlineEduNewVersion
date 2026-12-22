import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { Text } from "react-native";
import { act, create, ReactTestRenderer } from "react-test-renderer";

const listeners: ((error: Error) => void)[] = [];

jest.mock("expo", () => ({ reloadAppAsync: jest.fn() }));
jest.mock("@/src/utils/globalErrorHandler", () => ({
  subscribeToFatalErrors: (listener: (error: Error) => void) => {
    listeners.push(listener);
    return () => listeners.splice(listeners.indexOf(listener), 1);
  },
}));

import AppErrorBoundary from "./AppErrorBoundary";

const Boom = (): React.ReactElement => {
  throw new Error("render failed");
};

const texts = (tree: ReactTestRenderer) =>
  tree.root.findAllByType(Text).map((node) => node.props.children);

describe("AppErrorBoundary", () => {
  beforeEach(() => {
    listeners.length = 0;
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("renders its children when nothing fails", () => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(
        <AppErrorBoundary>
          <Text>ok</Text>
        </AppErrorBoundary>,
      );
    });
    expect(texts(tree)).toEqual(["ok"]);
  });

  it("shows the recovery screen instead of crashing on a render error", () => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(
        <AppErrorBoundary>
          <Boom />
        </AppErrorBoundary>,
      );
    });
    expect(texts(tree)).toContain("Nimadir xato ketdi");
  });

  it("shows the recovery screen for a fatal error outside rendering", () => {
    let tree!: ReactTestRenderer;
    act(() => {
      tree = create(
        <AppErrorBoundary>
          <Text>ok</Text>
        </AppErrorBoundary>,
      );
    });
    expect(listeners).toHaveLength(1);
    act(() => listeners[0](new Error("timer failed")));
    expect(texts(tree)).toContain("Nimadir xato ketdi");
  });
});
