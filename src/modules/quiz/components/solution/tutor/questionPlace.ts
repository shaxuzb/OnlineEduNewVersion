type Question = {
  questionNumber: number;
  dbQuestionNumber: number;
  subTestNo: number;
  partLabel: string | null;
};

/** "A)" of a two-part question, as the book prints it: "a". */
const partOf = (label: string | null) =>
  label?.match(/[a-z]/i)?.[0].toLowerCase() ?? null;

/** Short name for the header of the tutor's sheet. */
export const questionTitle = ({ partLabel, questionNumber }: Question) => {
  const part = partOf(partLabel);
  return `${questionNumber}-savol${part ? `, ${part}) qismi` : ""}`;
};

/** How to find the question in the book, for the tutor. */
export const questionPlace = (question: Question, subTestCount: number) => {
  const { questionNumber, dbQuestionNumber, subTestNo } = question;
  const part = partOf(question.partLabel);
  if (part) return `${questionNumber}-savolning ${part}) qismi`;
  if (subTestCount < 2) return `${questionNumber}-savol`;
  // Some books start every test from 1, others number the questions through.
  const through =
    dbQuestionNumber === questionNumber
      ? ""
      : ` (raqamlar boshidan oxirigacha ketma-ket bo‘lsa, ${dbQuestionNumber}-savol)`;
  return `${subTestNo}-test bo‘limidagi ${questionNumber}-savol${through}`;
};
