'use client';

import React from 'react';

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-xl border border-[#D8E8F8] p-4 space-y-3 animate-pulse">
      <div className="h-4 bg-slate-100 rounded w-1/3" />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="h-10 bg-slate-50 rounded-lg w-full" />
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white rounded-xl border border-[#D8E8F8] p-5 space-y-3">
          <div className="h-3 bg-slate-100 rounded w-1/2" />
          <div className="h-7 bg-slate-100 rounded w-2/3" />
          <div className="h-3 bg-slate-50 rounded w-3/4" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-dashed border-[#D8E8F8] p-8 text-center">
      <h3 className="font-heading font-bold text-lg text-[#0A1A33] mb-1">{title}</h3>
      <p className="text-xs text-[#5B6B82] max-w-md mx-auto mb-4">{description}</p>
      {action}
    </div>
  );
}
