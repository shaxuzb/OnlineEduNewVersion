import fs from "fs";
import path from "path";

const readScreen = (name: string) =>
  fs.readFileSync(
    path.join(__dirname, "../screens", name, "index.tsx"),
    "utf8",
  );

describe("mock quiz screen UI parity", () => {
  it.each([
    ["QuizResultsScreen", "MockQuizResultsScreen", "ResultsView"],
    ["QuizHistoryScreen", "MockQuizHistoryScreen", "HistoryView"],
    ["QuizSolutionScreen", "MockQuizSolutionScreen", "SolutionView"],
  ])("%s and %s draw the same %s", (themeScreen, mockScreen, view) => {
    expect(readScreen(themeScreen)).toContain(`<${view}`);
    expect(readScreen(mockScreen)).toContain(`<${view}`);
  });

  it("certificate and mock tests run on the same stage", () => {
    expect(readScreen("CertificateQuizScreen")).toContain("<TestStage");
    expect(readScreen("MockQuizScreen")).toContain("<TestStage");
  });
});
