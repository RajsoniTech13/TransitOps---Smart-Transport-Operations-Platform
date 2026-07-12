import { LoginForm } from '@/features/authentication/components/login-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to your TransitOps account.',
};

export default function LoginPage() {
  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm">
      <div className="flex flex-col space-y-1.5 p-6">
        <h3 className="font-semibold leading-none tracking-tight">Sign In</h3>
        <p className="text-sm text-muted-foreground">
          Enter your email below to login to your account.
        </p>
      </div>
      <div className="p-6 pt-0">
        <LoginForm />
      </div>
    </div>
  );
}
