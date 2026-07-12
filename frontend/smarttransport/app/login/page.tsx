'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Loader2, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { apiService } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const MOCK_CREDENTIALS = [
  { role: 'Fleet Manager', email: 'admin@transitops.com' },
  { role: 'Driver', email: 'amit@transitops.com' },
  { role: 'Safety Officer', email: 'sanjay@transitops.com' },
  { role: 'Financial Analyst', email: 'neha@transitops.com' },
];

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const user = await apiService.login(data.email, data.password);
      login(user);
      toast.success(`Welcome back, ${user.name}!`, {
        description: `Logged in securely as ${user.role}`,
      });
      router.push('/dashboard');
    } catch (error) {
      toast.error('Authentication Failed', {
        description: (error as Error).message || 'Invalid email or password.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', 'password', { shouldValidate: true });
    // Automatically submit the form
    handleSubmit(onSubmit)();
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-muted/30 p-4 md:p-8">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary shadow-sm mb-4">
          <ShieldCheck className="h-6 w-6 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">TransitOps Platform</h1>
        <p className="text-muted-foreground mt-2 max-w-[400px]">
          Enterprise transport operations, dispatch, and compliance management.
        </p>
      </div>

      <div className="grid w-full max-w-4xl grid-cols-1 md:grid-cols-5 gap-6">
        
        {/* Left Side: Login Form */}
        <Card className="col-span-1 md:col-span-3 shadow-md border-border/60">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-xl font-bold tracking-tight">Sign In to Workspace</CardTitle>
            <CardDescription>
              Enter your credentials to access your personalized dashboard.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    className="pl-9"
                    {...register('email')}
                    disabled={isLoading}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <a href="#" className="text-xs font-medium text-primary hover:underline">Forgot password?</a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                    {...register('password')}
                    disabled={isLoading}
                  />
                </div>
                {errors.password && (
                  <p className="text-xs text-destructive">{errors.password.message}</p>
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-4">
              <Button type="submit" className="w-full h-10 font-semibold" disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Continue to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Right Side: Demo Accounts */}
        <Card className="col-span-1 md:col-span-2 bg-muted/50 border-border/40 shadow-none">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold">Test Environments</CardTitle>
            <CardDescription className="text-xs">
              One-click login with pre-configured RBAC profiles for testing purposes.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_CREDENTIALS.map((cred) => (
              <button
                key={cred.role}
                type="button"
                disabled={isLoading}
                onClick={() => handleDemoFill(cred.email)}
                className="w-full flex flex-col items-start p-3 rounded-lg border border-border/50 bg-background hover:bg-muted/80 hover:border-border transition-all text-left group"
              >
                <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {cred.role}
                </span>
                <span className="text-xs text-muted-foreground mt-1 font-mono">
                  {cred.email}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
