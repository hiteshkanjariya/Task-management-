import React from 'react';

interface BadgeProps {
  variant: 'pending' | 'in-progress' | 'completed' | 'low' | 'medium' | 'high' | 'admin' | 'employee';
  className?: string;
}

export default function Badge({ variant, className = '' }: BadgeProps) {
  const styles = {
    // Status styles
    pending: 'bg-amber-950/40 text-amber-400 border border-amber-800/40',
    'in-progress': 'bg-indigo-950/40 text-indigo-400 border border-indigo-800/40',
    completed: 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40',
    
    // Priority styles
    low: 'bg-slate-800/60 text-slate-400 border border-slate-700/60',
    medium: 'bg-orange-950/40 text-orange-400 border border-orange-800/40',
    high: 'bg-rose-950/40 text-rose-400 border border-rose-800/40',

    // Role styles
    admin: 'bg-purple-950/40 text-purple-400 border border-purple-800/40',
    employee: 'bg-sky-950/40 text-sky-400 border border-sky-800/40',
  };

  const label = {
    pending: 'Pending',
    'in-progress': 'In Progress',
    completed: 'Completed',
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    admin: 'Admin',
    employee: 'Employee',
  }[variant];

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${styles[variant]} ${className}`}>
      {label}
    </span>
  );
}
