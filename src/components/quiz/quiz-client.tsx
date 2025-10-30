"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { QuizQuestion, QuizResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { saveQuizResult } from "@/lib/firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle, TimerIcon } from "lucide-react";

type QuizClientProps = {
  questions: QuizQuestion[];
};

export default function QuizClient({ questions }: QuizClientProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<(string | null)[]>(
    new Array(questions.length).fill(null)
  );
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const finishQuiz = useCallback(async () => {
    if (!user) return;

    let score = 0;
    let correctAnswers = 0;
    selectedAnswers.forEach((answer, index) => {
      if (answer) {
        if (answer === questions[index].correctAnswer) {
          score += 1;
          correctAnswers += 1;
        } else {
          score -= 0.25;
        }
      }
    });

    const result: QuizResult = {
      userId: user.uid,
      userName: user.displayName || "Anonymous",
      score: Math.max(0, score),
      accuracy: (correctAnswers / questions.length) * 100,
      completedAt: new Date(),
      timeTaken: 600 - timeLeft,
      totalQuestions: questions.length,
      correctAnswers: correctAnswers,
    };

    try {
      const resultId = await saveQuizResult(result);
      localStorage.setItem("latestQuizResult", JSON.stringify({...result, id: resultId}));
      router.push("/quiz/results");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save your quiz result. Please try again.",
        variant: "destructive",
      });
    }
  }, [user, selectedAnswers, questions, timeLeft, router, toast]);

  useEffect(() => {
    if (timeLeft <= 0) {
      finishQuiz();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, finishQuiz]);

  const handleSelectOption = (option: string) => {
    if (isAnswered) return;

    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = option;
    setSelectedAnswers(newAnswers);
    setIsAnswered(true);
  };

  const handleNextQuestion = () => {
    setIsAnswered(false);
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const getButtonClass = (option: string) => {
    if (!isAnswered) return "bg-secondary hover:bg-secondary/80";
    const currentQuestion = questions[currentQuestionIndex];
    if (option === currentQuestion.correctAnswer) {
      return "bg-correct text-correct-foreground hover:bg-correct/90";
    }
    if (option === selectedAnswers[currentQuestionIndex]) {
      return "bg-destructive text-destructive-foreground hover:bg-destructive/90";
    }
    return "bg-secondary hover:bg-secondary/80";
  };
  
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  
  if (authLoading || !user) {
    return (
       <div className="container mx-auto py-8 flex flex-col items-center">
            <Card className="w-full max-w-3xl">
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-full mt-4" />
                    <Skeleton className="h-4 w-32 mx-auto mt-2" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <Skeleton className="h-8 w-3/4 mx-auto" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }

  const isCorrect = isAnswered && selectedAnswers[currentQuestionIndex] === currentQuestion.correctAnswer;

  return (
    <div className="container mx-auto py-8 flex flex-col items-center">
        <Card className="w-full max-w-3xl">
            <CardHeader>
                <div className="flex justify-between items-center mb-4">
                    <CardTitle className="text-xl md:text-2xl">AI Quiz Challenge</CardTitle>
                    <div className="flex items-center gap-2 text-lg font-semibold text-accent">
                        <TimerIcon className="h-6 w-6" />
                        <span>{formatTime(timeLeft)}</span>
                    </div>
                </div>
                <Progress value={progress} className="w-full" />
                <CardDescription className="text-center pt-2">Question {currentQuestionIndex + 1} of {questions.length}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <h2 className="text-2xl font-semibold text-center">{currentQuestion.question}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {currentQuestion.options.map((option) => (
                        <Button
                            key={option}
                            onClick={() => handleSelectOption(option)}
                            className={`h-auto text-wrap whitespace-normal justify-start p-4 text-left ${getButtonClass(option)}`}
                            disabled={isAnswered}
                            variant="secondary"
                        >
                            {option}
                        </Button>
                        ))}
                    </div>
                    {isAnswered && (
                        <div className="flex flex-col items-center gap-4">
                             <Alert variant={isCorrect ? "correct" : "destructive"}>
                                {isCorrect ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                                <AlertTitle>{isCorrect ? "Correct!" : "Incorrect!"}</AlertTitle>
                                {!isCorrect && <AlertDescription>The correct answer is: {currentQuestion.correctAnswer}</AlertDescription>}
                            </Alert>
                            <Button onClick={handleNextQuestion} className="w-full md:w-auto bg-accent text-accent-foreground hover:bg-accent/90">
                                {currentQuestionIndex < questions.length - 1
                                ? "Next Question"
                                : "Finish Quiz"}
                            </Button>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
