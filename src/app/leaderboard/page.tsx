"use client";

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getLeaderboard } from '@/lib/firebase/firestore';
import type { QuizResult } from '@/lib/types';
import Header from '@/components/shared/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Crown } from 'lucide-react';

type LeaderboardEntry = Omit<QuizResult, 'accuracy' | 'timeTaken' | 'totalQuestions' | 'correctAnswers'>;

export default function LeaderboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace('/login');
      } else {
        const fetchLeaderboard = async () => {
          setLoading(true);
          const data = await getLeaderboard();
          setLeaderboard(data);
          setLoading(false);
        };
        fetchLeaderboard();
      }
    }
  }, [user, authLoading, router]);

  const renderSkeleton = () => (
    <div className="space-y-2">
      {[...Array(10)].map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-chart-1';
    if (rank === 2) return 'text-chart-2';
    if (rank === 3) return 'text-chart-3';
    return 'text-muted-foreground';
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Leaderboard</CardTitle>
            <CardDescription>See how you stack up against the top players.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              renderSkeleton()
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Rank</TableHead>
                    <TableHead>Player</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leaderboard.map((entry, index) => (
                    <TableRow key={entry.id} className={entry.userId === user?.uid ? 'bg-accent/20' : ''}>
                      <TableCell className={`font-medium text-lg ${getRankColor(index + 1)}`}>
                        <div className="flex items-center gap-2">
                           {index < 3 && <Crown className="h-5 w-5" />}
                           <span>{index + 1}</span>
                        </div>
                      </TableCell>
                      <TableCell>{entry.userName}</TableCell>
                      <TableCell className="text-right font-bold text-lg">{entry.score.toFixed(2)}</TableCell>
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
