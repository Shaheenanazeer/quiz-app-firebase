import ResultsClient from "@/components/quiz/results-client";
import Header from "@/components/shared/header";
import { AuthProvider } from "@/components/providers/auth-provider";

export default function ResultsPage() {
  return (
    <AuthProvider>
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
                <ResultsClient />
            </main>
        </div>
    </AuthProvider>
  );
}
