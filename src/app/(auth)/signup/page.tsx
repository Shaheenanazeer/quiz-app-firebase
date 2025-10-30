import Link from 'next/link';
import { AuthForm } from '@/components/auth/auth-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icons } from '@/components/icons';

export default function SignUpPage() {
  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
        <div className="absolute top-4 left-4">
            <Link href="/" className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-foreground">
                &larr; Home
            </Link>
        </div>
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="flex justify-center items-center gap-2 mb-2">
                <Icons.logo className="h-8 w-8 text-primary" />
                <CardTitle className="text-2xl">Create an Account</CardTitle>
            </div>
          <CardDescription>Join QuizWhiz and start the challenge!</CardDescription>
        </CardHeader>
        <CardContent>
          <AuthForm isSignUp={true} />
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Login
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
