import fs from "fs";
import path from "path";

const readScreen = (relativePath: string) =>
  fs.readFileSync(path.join(__dirname, "..", relativePath), "utf8");

const resultScreens = [
  // Shared by QuizResultsScreen and MockQuizResultsScreen.
  "components/results/ResultsView.tsx",
  "screens/CertificateQuizResultsScreen/index.tsx",
];

describe("result screen exit policy", () => {
  it.each(resultScreens)(
    "%s hides the header back button and disables the back gesture after a test",
    (screenPath) => {
      const screen = readScreen(screenPath);

      expect(screen).toContain("headerBackVisible: false");
      // On again only for an attempt that was opened from the history.
      expect(screen).toContain("gestureEnabled: isFromHistory");
    },
  );
});
