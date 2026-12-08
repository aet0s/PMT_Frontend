import React from 'react';

export default function DashboardSkeleton() {
  return (
    <div className="flex-1 h-full overflow-y-auto bg-app p-4 sm:p-6 lg:p-8 animate-pulse">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left/Center Bento Skeleton */}
        <div className="xl:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="h-7 w-56 bg-surface-muted rounded-xl" />
              <div className="h-4 w-72 bg-surface-muted rounded-lg" />
            </div>
            <div className="h-10 w-64 bg-surface-muted rounded-xl" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2 h-40 bg-surface border border-border/60 rounded-2xl" />
            <div className="h-40 bg-surface border border-border/60 rounded-2xl" />
            <div className="h-40 bg-surface border border-border/60 rounded-2xl" />
            <div className="h-40 bg-surface border border-border/60 rounded-2xl" />
            <div className="h-40 bg-surface border border-border/60 rounded-2xl" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-64 bg-surface border border-border/60 rounded-2xl" />
            <div className="h-64 bg-surface border border-border/60 rounded-2xl" />
          </div>
        </div>

        {/* Right Personal Rail Skeleton */}
        <div className="xl:col-span-4 space-y-5">
          <div className="h-44 bg-surface border border-border/60 rounded-2xl" />
          <div className="h-36 bg-primary/20 rounded-2xl" />
          <div className="h-64 bg-surface border border-border/60 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
