import { generateAiQuizQuestions } from '@/ai/flows/generate-ai-quiz-questions';
import QuizClient from '@/components/quiz/quiz-client';
import Header from '@/components/shared/header';

export const dynamic = 'force-dynamic';

export default async function QuizPage() {

  const questionsData = await generateAiQuizQuestions({
    topic: 'AI',
    numQuestions: 20,
    difficulty: 'easy',
  });

  if (!questionsData || !questionsData.questions) {
    return <div>Failed to load quiz questions. Please try again.</div>;
  }
  
  return (
      <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-grow">
              <QuizClient questions={questionsData.questions} />
          </main>
      </div>
  );
}
