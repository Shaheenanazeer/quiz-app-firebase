"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { Icons } from '@/components/icons';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const handleStart = () => {
    if (user) {
      router.push('/quiz');
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="text-center space-y-6">
        <div className="flex justify-center items-center gap-4">
            <Icons.logo className="h-16 w-16 text-primary" />
            <h1 className="text-6xl font-bold font-headline text-primary">
              QuizWhiz
            </h1>
        </div>
        <p className="text-xl text-foreground/80 max-w-2xl mx-auto">
          Challenge your knowledge with AI-generated quizzes. Sign in to track your progress and compete on the leaderboard!
        </p>
        <div className="flex justify-center">
            <Button size="lg" onClick={handleStart} disabled={loading} variant="default" className="bg-accent text-accent-foreground hover:bg-accent/90">
                {loading ? 'Loading...' : 'Start the Quiz!'}
            </Button>
        </div>
      </div>
    </div>
  );
}
