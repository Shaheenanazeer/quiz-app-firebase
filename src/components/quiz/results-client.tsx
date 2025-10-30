"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLeaderboard } from "@/lib/firebase/firestore";
import type { QuizResult } from "@/lib/types";
import { BarChart, History, RefreshCw, Share2 } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "../ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

export default function ResultsClient() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [rank, setRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    const storedResult = localStorage.getItem("latestQuizResult");
    if (!storedResult) {
      router.replace("/history");
      return;
    }
    
    const parsedResult: QuizResult = JSON.parse(storedResult);
    if(parsedResult.userId !== user.uid) {
        localStorage.removeItem("latestQuizResult");
        router.replace("/history");
        return;
    }

    setResult(parsedResult);

    const fetchRank = async () => {
      try {
        const leaderboard = await getLeaderboard();
        const userRank = leaderboard.findIndex(entry => entry.userId === parsedResult.userId) + 1;
        setRank(userRank > 0 ? userRank : null);
      } catch (error) {
        console.error("Failed to fetch rank", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRank();
  }, [router, user, authLoading]);

  if (loading || !result) {
    return (
        <div className="container mx-auto py-8 flex flex-col items-center">
            <Card className="w-full max-w-2xl text-center">
                <CardHeader>
                    <Skeleton className="h-8 w-48 mx-auto" />
                    <Skeleton className="h-4 w-64 mx-auto mt-2" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
                    </div>
                    <div className="flex justify-center gap-4 pt-4">
                        <Skeleton className="h-10 w-32" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
  }

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const handleShare = () => {
    if (navigator.share) {
        navigator.share({
            title: 'QuizWhiz Results!',
            text: `I scored ${result.score.toFixed(2)} on QuizWhiz! Challenge your AI knowledge!`,
            url: window.location.origin
        })
    } else {
        // Fallback for desktop browsers
        navigator.clipboard.writeText(`I scored ${result.score.toFixed(2)} on QuizWhiz! Challenge your AI knowledge at ${window.location.origin}`);
        alert("Results copied to clipboard!");
    }
  }

  return (
    <div className="container mx-auto py-8 flex flex-col items-center">
        <Card className="w-full max-w-2xl text-center">
            <CardHeader>
                <CardTitle className="text-4xl font-headline">Quiz Complete!</CardTitle>
                <CardDescription>Here's how you did, {result.userName}.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Score</p>
                        <p className="text-3xl font-bold">{result.score.toFixed(2)}</p>
                    </div>
                    <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Accuracy</p>
                        <p className="text-3xl font-bold">{result.accuracy.toFixed(0)}%</p>
                    </div>
                    <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Time</p>
                        <p className="text-3xl font-bold">{formatTime(result.timeTaken)}</p>
                    </div>
                     <div className="bg-muted p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Rank</p>
                        <p className="text-3xl font-bold">{rank ? `#${rank}` : "-"}</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                    <Button onClick={() => router.push('/quiz')} size="lg" className="w-full sm:w-auto">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Retry Quiz
                    </Button>
                    <Button onClick={handleShare} variant="outline" size="lg" className="w-full sm:w-auto">
                        <Share2 className="mr-2 h-4 w-4" />
                        Share
                    </Button>
                </div>
                <div className="flex justify-center gap-4 text-sm text-muted-foreground">
                    <Link href="/history" className="flex items-center gap-1 hover:text-foreground"><History className="h-4 w-4"/>View History</Link>
                    <Link href="/leaderboard" className="flex items-center gap-1 hover:text-foreground"><BarChart className="h-4 w-4"/>Leaderboard</Link>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
