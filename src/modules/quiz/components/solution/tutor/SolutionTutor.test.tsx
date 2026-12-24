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

const mockExplain = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockRead = jest.fn<(path: string) => Promise<string>>();
jest.mock("@/src/services/ai/solutionTutor", () => {
  class SolutionError extends Error {
    code: string;
    constructor(code: string) {
      super(code);
      this.code = code;
    }
  }
  return {
    SolutionError,
    explainSolution: (...args: unknown[]) => mockExplain(...args),
  };
});
jest.mock("@/src/services/media/protectedPdfBase64", () => {
  class BookError extends Error {
    code: string;
    constructor(code: string) {
      super(code);
      this.code = code;
    }
  }
  return { BookError, readProtectedPdf: (path: string) => mockRead(path) };
});
jest.mock("@/src/context/ThemeContext", () => ({
  useTheme: () => ({ isDark: false }),
}));
jest.mock("@/src/utils/devicePerformance", () => ({
  liteShadow: (value: string) => value,
}));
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

import { SolutionError } from "@/src/services/ai/solutionTutor";
import { BookError } from "@/src/services/media/protectedPdfBase64";
import SolutionTutor from "./SolutionTutor";

const step = (title: string) => ({
  title,
  text: `${title} izohi`,
  formulas: ["1+1=2"],
  easier: `${title} osonroq`,
});
const question = { title: "3-savol", place: "3-savol", correctAnswer: "C" };

let tree: ReactTestRenderer;
const press = async (title: string) => {
  const [button] = tree.root.findAll((node) => node.props.title === title);
  await act(async () => button.props.onPress());
};
const shown = () => JSON.stringify(tree.toJSON());

describe("SolutionTutor", () => {
  beforeEach(async () => {
    mockExplain.mockReset();
    mockRead.mockReset().mockResolvedValue("BOOK");
    await act(async () => {
      tree = create(<SolutionTutor question={question} pdfPath="book/pdf" />);
    });
  });
  afterEach(() => act(() => tree.unmount()));

  it("opens the solution step by step and keeps it", async () => {
    mockExplain.mockResolvedValue({
      question: "Hisoblang",
      steps: [step("Bo‘lish"), step("Ayirish")],
    });
    await press("AI tushuntirsin");
    expect(shown()).toContain("Bo‘lish izohi");
    expect(shown()).not.toContain("Ayirish izohi");

    await press("Tushunmadim");
    expect(shown()).toContain("Bo‘lish osonroq");

    await press("Tushundim");
    expect(shown()).toContain("Ayirish izohi");
    await press("Tushundim, rahmat");
    expect(shown()).not.toContain("Ayirish izohi");

    await press("AI tushuntirsin");
    expect(mockExplain).toHaveBeenCalledTimes(1);
  });

  it("says that there is no trusted solution and tries again", async () => {
    mockExplain.mockRejectedValue(new SolutionError("unsure"));
    await press("AI tushuntirsin");
    expect(shown()).toContain("Ishonchli yechim chiqmadi");
    await press("Qayta urinish");
    expect(mockExplain).toHaveBeenCalledTimes(2);
    expect(mockRead).toHaveBeenCalledTimes(1);
  });

  it("does not ask the tutor without a book", async () => {
    mockRead.mockRejectedValue(new BookError("noBook"));
    await press("AI tushuntirsin");
    expect(shown()).toContain("Test kitobi yuklanmagan");
    expect(mockExplain).not.toHaveBeenCalled();
  });
});
