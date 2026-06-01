'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  User, 
  Mail, 
  Calendar, 
  Lock, 
  ShieldCheck, 
  Save, 
  Camera
} from 'lucide-react';
import { IUser } from '@/types';
import { updateProfileSchema, UpdateProfileInput } from '@/validations/user';
import { useToast } from '@/components/ui/ToastContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Skeleton from '@/components/ui/Skeleton';

export default function EmployeeProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const userId = session?.user?.id;

  // Fetch current user details
  const { data: userProfile, isLoading, error } = useQuery({
    queryKey: ['profile', userId],
    queryFn: async () => {
      const res = await axios.get(`/api/users/${userId}`);
      return res.data.data as IUser;
    },
    enabled: !!userId,
  });

  // Profile Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    values: userProfile ? {
      name: userProfile.name,
      email: userProfile.email,
      password: '',
      avatar: userProfile.avatar || '',
    } : undefined,
  });

  // Update Profile Mutation
  const updateMutation = useMutation({
    mutationFn: async (data: UpdateProfileInput) => {
      // Strip out password if empty
      const payload: any = { ...data };
      if (!payload.password || payload.password.trim() === '') {
        delete payload.password;
      }
      const res = await axios.put(`/api/users/${userId}`, payload);
      return res.data;
    },
    onSuccess: async (resData) => {
      toast('Profile updated successfully', 'success');
      
      // Invalidate queries to refresh details
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });

      // Dynamically update NextAuth session data on the client side
      await updateSession({
        user: {
          name: resData.data.name,
          avatar: resData.data.avatar,
        },
      });
    },
    onError: (err: any) => {
      toast(err.response?.data?.error || 'Failed to update profile', 'error');
    },
  });

  const onSubmit = (data: UpdateProfileInput) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !userProfile) {
    return (
      <div className="bg-rose-950/30 border border-rose-800 p-6 rounded-xl text-rose-300">
        <h3 className="font-semibold text-lg mb-2">Profile Error</h3>
        <p>Failed to retrieve account records. Please log in again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header Profile Title */}
      <div>
        <h2 className="text-xl font-bold text-white">Account Settings</h2>
        <p className="text-xs text-gray-500 mt-0.5">Manage your personal profile, details, and login password</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card Summary */}
        <div className="bg-[#151d30] border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-between text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 rounded-full blur-2xl" />
          
          <div className="space-y-4 w-full">
            <div className="relative inline-block mx-auto group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={userProfile.avatar || 'https://ui-avatars.com/api/?name=User'}
                alt={userProfile.name}
                className="w-24 h-24 rounded-full border-2 border-slate-700 object-cover group-hover:opacity-75 transition-opacity"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/40 rounded-full transition-opacity cursor-pointer">
                <Camera className="w-5 h-5 text-gray-200" />
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{userProfile.name}</h3>
              <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mt-0.5">
                {userProfile.role} Account
              </p>
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-800 w-full" />

            <div className="space-y-2.5 text-left text-xs text-gray-400 w-full">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="truncate">{userProfile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="capitalize">Role Level: {userProfile.role}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  Joined: {new Date(userProfile.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Form fields editor */}
        <div className="lg:col-span-2 bg-[#151d30] border border-slate-800 rounded-xl p-6 shadow-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-850 pb-2 mb-4 flex items-center gap-2">
              <User className="w-4.5 h-4.5 text-indigo-400" />
              Edit Credentials
            </h4>

            {/* Name */}
            <Input
              label="Full Name"
              placeholder="Your Name"
              error={errors.name?.message}
              {...register('name')}
            />

            {/* Email */}
            <Input
              label="Email Address"
              placeholder="your.email@example.com"
              type="email"
              error={errors.email?.message}
              {...register('email')}
            />

            {/* Avatar Input (optional URL) */}
            <Input
              label="Avatar URL (Optional)"
              placeholder="https://example.com/avatar.jpg"
              error={errors.avatar?.message}
              {...register('avatar')}
            />

            {/* Password */}
            <div className="relative">
              <Lock className="absolute left-3 top-[37px] w-4.5 h-4.5 text-slate-500" />
              <Input
                label="New Password (Leave blank to keep current)"
                placeholder="Min 6 characters"
                type="password"
                className="pl-10"
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            <Button
              type="submit"
              className="w-full sm:w-auto px-6 py-2.5 flex items-center justify-center gap-2 shadow-lg"
              isLoading={updateMutation.isPending}
            >
              <Save className="w-4 h-4" />
              Save Settings
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
