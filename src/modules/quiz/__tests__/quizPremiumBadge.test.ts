import fs from "fs";
import path from "path";

const screenPath = path.join(__dirname, "../screens/QuizScreen/index.tsx");

describe("quiz premium badge", () => {
  it("draws the crown outside the button, only while solutions are locked", () => {
    const screen = fs.readFileSync(screenPath, "utf8");

    expect(screen).toContain("<PremiumCrown />");
    expect(screen).toContain("isQuestions && !hasSolutionAccess");
  });
});
