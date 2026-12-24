export type TextRun = { text: string; bold: boolean };

export type TutorBlock =
  { type: "text"; runs: TextRun[] } | { type: "formula"; math: string };

/** `$$…$$`, `\[…\]`, `$…$` and `\(…\)`, whichever the model chose. */
const FORMULA =
  /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)/g;
/** Marks that plain text cannot show. */
const NEEDS_DRAWING = /[\\^_{}]/;

const toRuns = (text: string): TextRun[] =>
  text
    .split(/(\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("**") && part.endsWith("**") && part.length > 4
        ? { text: part.slice(2, -2), bold: true }
        : { text: part, bold: false },
    );

const cleanText = (text: string) =>
  text
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[*-]\s+/gm, "• ")
    .replace(/`/g, "")
    .replace(/\n{3,}/g, "\n\n");

/** Splits an answer into text and the formulas drawn on their own line. */
export const parseTutorText = (answer: string): TutorBlock[] => {
  const blocks: TutorBlock[] = [];
  let text = "";
  const flush = () => {
    const clean = cleanText(text).trim();
    if (clean) blocks.push({ type: "text", runs: toRuns(clean) });
    text = "";
  };

  let end = 0;
  for (const match of answer.matchAll(FORMULA)) {
    text += answer.slice(end, match.index);
    end = match.index + match[0].length;
    const math = (match[1] ?? match[2] ?? match[3] ?? match[4]).trim();
    const isOwnLine = Boolean(match[1] ?? match[2]);
    if (isOwnLine || NEEDS_DRAWING.test(math)) {
      flush();
      blocks.push({ type: "formula", math });
    } else {
      text += math;
    }
  }
  text += answer.slice(end);
  flush();
  return blocks;
};
