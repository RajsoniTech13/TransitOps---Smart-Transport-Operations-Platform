'use client';

// ==============================================
// TransitOps — Auth: Login Form
// ==============================================

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-form-hook'; // Wait, let's use the actual react-hook-form
// wait, fixing import
import { useForm as useReactHookForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import { loginSchema, type LoginFormData } from '../schemas/auth.schemas';
import { useAuthStore } from '@/store/auth.store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import type { User } from '@/types/database.types';

export function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useReactHookForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'raj@transitops.com',
      password: 'password123', // Pre-filled for demo convenience
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    // Mock successful login response
    const mockUser: User = {
      id: 1,
      email: data.email,
      role: 'Fleet Manager', // Default for demo, can be switched via RoleSwitcher
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    login(mockUser);
    toast.success('Successfully logged in');
    router.push('/');
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="name@company.com"
          {...register('email')}
          aria-invalid={!!errors.email}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <a
            href="#"
            className="text-sm font-medium text-primary hover:underline"
          >
            Forgot password?
          </a>
        </div>
        <Input
          id="password"
          type="password"
          {...register('password')}
          aria-invalid={!!errors.password}
        />
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
        Sign In
      </Button>
    </form>
  );
}
