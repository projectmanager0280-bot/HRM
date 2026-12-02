import React from 'react';

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}> = ({ children, className = '', padding = true }) => (
  <div
    className={`bg-white border border-[#E2E8F0] rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${
      padding ? 'p-5' : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const KpiCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: 'blue' | 'navy' | 'green' | 'amber' | 'red' | 'purple';
  trend?: string;
}> = ({ title, value, subtitle, icon, accent = 'blue', trend }) => {
  const accentMap = {
    blue: 'bg-[#EFF6FF] text-[#155DFC]',
    navy: 'bg-slate-100 text-[#0B223D]',
    green: 'bg-emerald-50 text-[#16A34A]',
    amber: 'bg-amber-50 text-[#F59E0B]',
    red: 'bg-red-50 text-[#DC2626]',
    purple: 'bg-violet-50 text-violet-600',
  };

  return (
    <Card className="hover:border-slate-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">{title}</p>
          <p className="mt-2 text-2xl font-bold text-[#1E293B] tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#64748B]">{subtitle}</p>}
          {trend && <p className="mt-1 text-xs font-medium text-[#16A34A]">{trend}</p>}
        </div>
        <div className={`p-2.5 rounded-xl shrink-0 ${accentMap[accent]}`}>{icon}</div>
      </div>
    </Card>
  );
};
