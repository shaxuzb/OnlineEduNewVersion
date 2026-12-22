export interface LocalQuizAnswer {
  id: number;
  questionId: number;
  videoFileId: string;
  partLabel: string;
  orderNumber: number;
  selectedOption: string | null;
  isConfirmed: boolean;
  isCorrect: boolean;
  photos: {
    fileId: string;
    relativePath: string;
  }[];
  correctAnswer: string;
}
