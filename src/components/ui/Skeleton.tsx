import React from 'react';

interface SkeletonProps {
  className?: string;
}

export default function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div className={`animate-pulse bg-slate-800 rounded-md ${className}`} />
  );
}

// Subcomponents for common patterns
export function SkeletonCard() {
  return (
    <div className="bg-[#151d30] border border-slate-800 rounded-xl p-6 flex flex-col gap-4">
      <Skeleton className="h-6 w-1/3" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-full" />
    </div>
  );
}

export function SkeletonTableRow() {
  return (
    <div className="flex items-center justify-between p-4 border-b border-slate-800 animate-pulse">
      <div className="flex items-center gap-3 w-1/3">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div className="flex flex-col gap-2 w-full">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-4 w-1/6" />
      <Skeleton className="h-4 w-1/6" />
      <Skeleton className="h-8 w-24 rounded-lg" />
    </div>
  );
}
