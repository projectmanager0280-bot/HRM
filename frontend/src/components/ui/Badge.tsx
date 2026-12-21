import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  warning: 'bg-amber-50 text-[#D97706] border-amber-200',
  danger: 'bg-red-50 text-[#DC2626] border-red-200',
  info: 'bg-[#EFF6FF] text-[#155DFC] border-blue-200',
  neutral: 'bg-slate-100 text-[#64748B] border-slate-200',
  purple: 'bg-violet-50 text-violet-700 border-violet-200',
};

const STATUS_TO_VARIANT: Record<string, BadgeVariant> = {
  ACTIVE: 'success',
  PRESENT: 'success',
  APPROVED: 'success',
  PAID: 'success',
  COMPLETED: 'success',
  VERIFIED: 'success',
  AVAILABLE: 'success',
  SELECTED: 'success',
  OFFER_ACCEPTED: 'success',
  OPEN: 'success',
  WFH: 'info',
  IN_PROGRESS: 'info',
  ASSIGNED: 'info',
  MANAGER_APPROVED: 'info',
  SHORTLISTED: 'info',
  SCHEDULED: 'info',
  ON_HOLD: 'warning',
  PENDING: 'warning',
  PENDING_APPROVAL: 'warning',
  PENDING_SELF: 'warning',
  PENDING_MANAGER: 'warning',
  PENDING_HR: 'warning',
  LATE: 'warning',
  HALF_DAY: 'warning',
  PROBATION: 'warning',
  NOTICE_PERIOD: 'warning',
  REVIEW: 'purple',
  CLARIFICATION_REQUESTED: 'warning',
  TECHNICAL_ROUND: 'purple',
  HR_ROUND: 'purple',
  INTERVIEW: 'purple',
  OFFER_SENT: 'purple',
  REJECTED: 'danger',
  TERMINATED: 'danger',
  SUSPENDED: 'danger',
  LOCKED: 'danger',
  ABSENT: 'danger',
  OVERDUE: 'danger',
  URGENT: 'danger',
  HIGH: 'danger',
  DAMAGED: 'danger',
  AT_RISK: 'danger',
  INACTIVE: 'neutral',
  CANCELLED: 'neutral',
  CLOSED: 'neutral',
  DRAFT: 'neutral',
  RETIRED: 'neutral',
};

const ACRONYM_MAP: Record<string, string> = {
  WFH: 'WFH',
  HR: 'HR',
  IT: 'IT',
  ID: 'ID',
  PF: 'PF',
  RBAC: 'RBAC',
  ATS: 'ATS',
};

export const StatusBadge: React.FC<{
  status: string;
  variant?: BadgeVariant;
  className?: string;
}> = ({ status, variant, className = '' }) => {
  const resolved = variant || STATUS_TO_VARIANT[status.toUpperCase()] || 'neutral';
  const label = status
    .replace(/_/g, ' ')
    .split(' ')
    .map((word) => {
      const upper = word.toUpperCase();
      if (ACRONYM_MAP[upper]) return ACRONYM_MAP[upper];
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${VARIANT_CLASSES[resolved]} ${className}`}
    >
      {label}
    </span>
  );
};
