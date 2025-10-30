"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { ThemeToggle } from "./theme-toggle";
import { UserNav } from "../auth/user-nav";
import { useAuth } from "@/hooks/use-auth";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Icons.logo className="h-6 w-6" />
          <span className="font-bold">QuizWhiz</span>
        </Link>
        <nav className="flex items-center space-x-6 text-sm font-medium">
          {user && (
            <>
              <Link
                href="/quiz"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Quiz
              </Link>
              <Link
                href="/history"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                History
              </Link>
              <Link
                href="/leaderboard"
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                Leaderboard
              </Link>
            </>
          )}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <ThemeToggle />
          {user ? (
            <UserNav />
          ) : (
            <div className="flex items-center space-x-2">
                <Button asChild variant="ghost">
                    <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                    <Link href="/signup">Sign Up</Link>
                </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
