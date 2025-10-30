"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getQuizHistory } from '@/lib/firebase/firestore';
import type { QuizResult } from '@/lib/types';
import Header from '@/components/shared/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export default function HistoryPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [history, setHistory] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace('/login');
      } else {
        const fetchHistory = async () => {
          setLoading(true);
          const userHistory = await getQuizHistory(user.uid);
          setHistory(userHistory);
          setLoading(false);
        };
        fetchHistory();
      }
    }
  }, [user, authLoading, router]);

  const renderSkeleton = () => (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Quiz History</CardTitle>
            <CardDescription>A record of all your past quiz attempts.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              renderSkeleton()
            ) : history.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>You haven't completed any quizzes yet.</p>
                <a href="/quiz" className="text-primary hover:underline mt-2 inline-block">Start a new quiz</a>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="text-right">Accuracy</TableHead>
                    <TableHead className="text-right">Time Taken</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell>{format(new Date(result.completedAt), "PPP p")}</TableCell>
                      <TableCell className="text-right font-medium">{result.score.toFixed(2)}</TableCell>
                      <TableCell className="text-right">{result.accuracy.toFixed(0)}%</TableCell>
                      <TableCell className="text-right">{Math.floor(result.timeTaken/60)}m {result.timeTaken % 60}s</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
