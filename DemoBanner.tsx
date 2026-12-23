import React from 'react';
import { Info } from 'lucide-react';

export const DemoBadge: React.FC<{ label?: string }> = ({ label = 'Demo Data' }) => (
  <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ub-badge-demo">
    <Info className="h-3 w-3" />
    {label}
  </span>
);

export const DemoNoticeBanner: React.FC<{ text: string }> = ({ text }) => (
  <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs sm:text-sm text-amber-900 flex items-start sm:items-center gap-2.5">
    <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
    <p>{text}</p>
  </div>
);
