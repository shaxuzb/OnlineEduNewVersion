export interface LocalQuizAnswer {
  questionId: number;
  videoFileId: string;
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
