'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { signIn, useSession } from 'next-auth/react';
import { loginSchema, LoginInput } from '@/validations/auth';
import { useToast } from '@/components/ui/ToastContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Layers, Lock, Mail } from 'lucide-react';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  // Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  // Redirect if session exists
  useEffect(() => {
    if (status === 'authenticated' && session) {
      if (session.user.role === 'admin') {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/employee/dashboard');
      }
    }
  }, [session, status, router]);

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        toast(result.error, 'error');
      } else {
        toast('Logged in successfully', 'success');
        // Let the useEffect run and handle redirect
      }
    } catch (err: any) {
      toast(err.message || 'An error occurred during sign in', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      const res = await axios.post('/api/seed');
      if (res.data.success) {
        toast('Database seeded successfully!', 'success');
        toast('Seed Admin: admin@example.com / password123', 'info');
      }
    } catch (err: any) {
      toast(err.response?.data?.error || 'Failed to seed database', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-indigo-500" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-indigo-600/10 rounded-2xl border border-indigo-500/20 mb-3 shadow-inner">
            <Layers className="w-10 h-10 text-indigo-500" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">
            Sign in to <span className="gradient-text">TaskFlow</span>
          </h2>
          <p className="text-sm text-gray-400 mt-2">
            Securely access your workspace dashboard
          </p>
        </div>

        {/* Card Container */}
        <div className="bg-[#151d30]/65 backdrop-blur-md border border-slate-800 rounded-2xl p-8 shadow-2xl relative">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email Field */}
            <div className="relative">
              <Mail className="absolute left-3.5 top-[38px] w-5 h-5 text-slate-500" />
              <Input
                label="Email Address"
                placeholder="you@example.com"
                type="email"
                className="pl-11"
                error={errors.email?.message}
                {...register('email')}
              />
            </div>

            {/* Password Field */}
            <div className="relative">
              <Lock className="absolute left-3.5 top-[38px] w-5 h-5 text-slate-500" />
              <Input
                label="Password"
                placeholder="••••••••"
                type="password"
                className="pl-11"
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full py-2.5 mt-2 shadow-lg"
              isLoading={isLoading}
            >
              Sign In
            </Button>
          </form>

          {/* Quick Setup Bypass Seeding */}
          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col items-center gap-3">
            <p className="text-xs text-gray-500 text-center">
              New deployment? Click below to seed the database with sample Admin and Employees.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full text-xs font-semibold"
              onClick={handleSeed}
              isLoading={isSeeding}
            >
              Seed Sample Database
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
