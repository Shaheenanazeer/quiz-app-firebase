export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

export interface QuizResult {
  id?: string;
  userId: string;
  userName: string;
  score: number;
  accuracy: number;
  completedAt: Date;
  timeTaken: number;
  totalQuestions: number;
  correctAnswers: number;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}
