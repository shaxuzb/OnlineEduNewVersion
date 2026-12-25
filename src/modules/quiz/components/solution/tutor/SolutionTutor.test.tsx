import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { expressionLesson } from "@/src/services/ai/lesson/expression";

const mockCreate = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockRead = jest.fn<(path: string) => Promise<string>>();
const mockForget = jest.fn();
const mockPrepare =
  jest.fn<
    (
      batches: string[][],
      onReady: (files: Record<string, string>) => void,
    ) => Promise<void>
  >();
const mockNavigate = jest.fn();
jest.mock("@react-navigation/native", () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));
jest.mock("@/src/services/ai/lesson/lessonTutor", () => {
  class LessonError extends Error {
    code: string;
    constructor(code: string) {
      super(code);
      this.code = code;
    }
  }
  return {
    LessonError,
    createLesson: (...args: unknown[]) => mockCreate(...args),
  };
});
jest.mock("@/src/services/ai/voice/speechFiles", () => ({
  prepareSpeech: (...args: Parameters<typeof mockPrepare>) =>
    mockPrepare(...args),
}));
jest.mock("@/src/services/ai/tutorBook", () => {
  class BookError extends Error {
    code: string;
    constructor(code: string) {
      super(code);
      this.code = code;
    }
  }
  return {
    BookError,
    uploadBook: (path: string) => mockRead(path),
    forgetBook: (book: unknown) => mockForget(book),
  };
});
jest.mock("@/src/context/ThemeContext", () => ({
  useTheme: () => ({ isDark: false }),
}));
jest.mock("@/src/utils/devicePerformance", () => ({
  liteShadow: (value: string) => value,
}));
jest.mock("react-native-reanimated", () => ({ useReducedMotion: () => true }));
jest.mock("react-native-video", () => "Video");
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock("@/src/components/ui/Appear", () => "Appear");
jest.mock("@/src/components/ui/Floating", () => "Floating");
jest.mock("@/src/components/ui/LinearGradient", () => "LinearGradient");
jest.mock("@/src/components/ui/Button", () => "Button");
jest.mock("@/src/components/ui/Art", () => () => null);
jest.mock("@/src/components/ui/Icon", () => () => null);
jest.mock("@/src/components/ui/MathAnswer", () => "MathAnswer");
jest.mock("../SquaredPaper", () => () => null);

import { LessonError } from "@/src/services/ai/lesson/lessonTutor";
import { BookError } from "@/src/services/ai/tutorBook";
import SolutionTutor from "./SolutionTutor";

const question = {
  title: "3-savol",
  place: "3-savol",
  correctAnswer: "B",
  mine: "A",
  isCorrect: false,
};

const BOOK = { name: "files/1", uri: "https://files/1" };

let tree: ReactTestRenderer;
const pressBy = async (prop: string, value: string) => {
  const [button] = tree.root.findAll(
    (node) => node.props[prop] === value && node.props.onPress,
  );
  await act(async () => button.props.onPress());
};
const press = (title: string) => pressBy("title", title);
const tap = (label: string) => pressBy("accessibilityLabel", label);
const shown = () => JSON.stringify(tree.toJSON());
/** The words of the bubble are separate pieces of text. */
const says = (line: string) =>
  tree.root.findAll((node) => node.props.say === line).length > 0;
const videos = () => tree.root.findAll((node) => String(node.type) === "Video");

describe("SolutionTutor", () => {
  beforeEach(async () => {
    mockNavigate.mockReset();
    mockCreate.mockReset();
    mockPrepare.mockReset().mockResolvedValue(undefined);
    mockForget.mockReset();
    mockRead.mockReset().mockResolvedValue(BOOK);
    await act(async () => {
      tree = create(<SolutionTutor question={question} pdfPath="book/pdf" />);
    });
  });
  afterEach(() => act(() => tree.unmount()));

  it("plays the lesson to its end and keeps it", async () => {
    mockCreate.mockResolvedValue(expressionLesson("32 - 24 : 8 * 3"));
    await press("AI tushuntirsin");
    expect(shown()).toContain("Birinchi qaysi amal?");
    expect(
      says(
        "Siz A) javobni belgilagansiz. Keling, to‘g‘ri yo‘lni o‘zingiz toping.",
      ),
    ).toBe(true);

    await tap("Ayirish");
    expect(shown()).toContain("Bu yurish xato");
    await press("Yurishni qaytarish");
    for (const key of ["Bo‘lish", "3", "Ko‘paytirish", "9", "23"]) {
      await tap(key);
    }
    expect(shown()).toContain("4 / 5");
    await press("Tushundim");
    expect(shown()).not.toContain("4 / 5");

    await press("AI tushuntirsin");
    expect(mockCreate).toHaveBeenCalledTimes(1);
  });

  it("speaks each line and can be silenced", async () => {
    mockPrepare.mockImplementation(async (batches, onReady) =>
      onReady(
        Object.fromEntries(
          batches.flat().map((line) => [line, `file:${line}`]),
        ),
      ),
    );
    mockCreate.mockResolvedValue(expressionLesson("32 - 24 : 8 * 3"));
    await press("AI tushuntirsin");
    expect(videos()[0].props.source.uri).toContain("Siz A)");
    await act(async () => videos()[0].props.onEnd());
    expect(videos()).toHaveLength(0);

    await tap("Bo‘lish");
    expect(videos()[0].props.source.uri).toContain("24 : 8 nechta");
    await tap("Ustoz ovozini o‘chirish");
    expect(videos()).toHaveLength(0);
    await tap("3");
    expect(videos()).toHaveLength(0);
    await tap("Ustoz ovozini yoqish");
    expect(videos()[0].props.source.uri).toContain("Barakalla");
  });

  it("goes on in writing when there is no voice", async () => {
    mockPrepare.mockRejectedValue(new Error("limit"));
    mockCreate.mockResolvedValue(expressionLesson("32 - 24 : 8 * 3"));
    await press("AI tushuntirsin");
    expect(shown()).toContain("Ovozsiz");
    await tap("Bo‘lish");
    expect(shown()).toContain("24 : 8 = ?");
  });

  it("gives the book once and takes it back at the end", async () => {
    mockCreate.mockRejectedValue(new LessonError("busy"));
    await press("AI tushuntirsin");
    await press("Qayta urinish");
    expect(mockRead).toHaveBeenCalledTimes(1);
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(mockForget).not.toHaveBeenCalled();
    await act(async () => tree.unmount());
    expect(mockForget).toHaveBeenCalledWith(BOOK);
  });

  it("opens the chat with the tutor", async () => {
    mockCreate.mockResolvedValue(expressionLesson("32 - 24 : 8 * 3"));
    await press("AI tushuntirsin");
    await tap("Ustozga savol yozish");
    expect(mockNavigate).toHaveBeenCalledWith("Chat");
  });

  it("says that there is no trusted solution and tries again", async () => {
    mockCreate.mockRejectedValue(new LessonError("unsure"));
    await press("AI tushuntirsin");
    expect(shown()).toContain("Ishonchli yechim chiqmadi");
    await press("Qayta urinish");
    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(mockRead).toHaveBeenCalledTimes(1);
  });

  it("does not ask the tutor without a book", async () => {
    mockRead.mockRejectedValue(new BookError("noBook"));
    await press("AI tushuntirsin");
    expect(shown()).toContain("Test kitobi yuklanmagan");
    expect(mockCreate).not.toHaveBeenCalled();
  });
});
