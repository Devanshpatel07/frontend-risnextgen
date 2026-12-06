import React from 'react';
import { LucideIcon } from 'lucide-react';

export function DashboardStatCard({
  title,
  value,
  subtext,
  icon: Icon,
  accentColor = '#0B3A8C'
}: {
  title: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  accentColor?: string;
}) {
  return (
    <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] hover:border-[#00A8F0] transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">{title}</p>
          <div className="font-heading font-extrabold text-3xl text-[#0A1A33] mt-1">{value}</div>
          {subtext && <p className="text-xs text-[#5B6B82] mt-1">{subtext}</p>}
        </div>
        <div
          className="w-11 h-11 rounded-xl bg-[#EAF5FF] flex items-center justify-center shrink-0"
          style={{ color: accentColor }}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export function EmptyStateBox({
  title,
  description,
  action
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 sm:p-10 text-center">
      <h3 className="font-heading font-bold text-xl text-[#0A1A33] mb-1.5">{title}</h3>
      <p className="text-sm text-[#5B6B82] max-w-md mx-auto mb-5">{description}</p>
      {action}
    </div>
  );
}
