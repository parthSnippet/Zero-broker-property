import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { VERIFICATION_LEVEL_INFO } from '../../mock';
import { ApprovalStatus, VerificationLevel } from '../../types/marketplace';

export type BadgeVariant =
  | 'default'
  | 'orange'
  | 'gold'
  | 'charcoal'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
  className?: string;
  title?: string;
  children: React.ReactNode;
}

const BADGE_STYLES: Record<BadgeVariant, string> = {
  default: 'bg-[#F7F7F5] text-[#6B7280] border-[#E5E7EB]',
  orange: 'bg-[#FFF3EC] text-[#C2410C] border-[#FBD5BF]',
  gold: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  charcoal: 'bg-[#111111] text-white border-[#111111]',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  info: 'bg-sky-50 text-sky-800 border-sky-200',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  icon,
  className = '',
  title,
  children,
}) => {
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-normal sm:whitespace-nowrap max-w-full leading-snug ${BADGE_STYLES[variant]} ${sizeClass} ${className}`}
    >
      {icon}
      <span>{children}</span>
    </span>
  );
};

export const VerificationBadge: React.FC<{
  level: VerificationLevel;
  showFull?: boolean;
}> = ({ level, showFull = false }) => {
  const info = VERIFICATION_LEVEL_INFO[level];
  const variantMap: Record<VerificationLevel, BadgeVariant> = {
    L0: 'default',
    L1: 'default',
    L2: 'orange',
    L3: 'gold',
    L4: 'charcoal',
  };

  return (
    <Badge
      variant={variantMap[level]}
      title={`${info.label} — ${info.summary}`}
      icon={
        <ShieldCheck
          className={`w-3.5 h-3.5 shrink-0 ${
            level === 'L4' ? 'text-[#FFB21A]' : 'text-[#F26522]'
          }`}
        />
      }
    >
      {showFull ? info.label : `${level} Verified`}
    </Badge>
  );
};

export const ApprovalStatusTag: React.FC<{ status: ApprovalStatus }> = ({ status }) => {
  const variantMap: Record<ApprovalStatus, BadgeVariant> = {
    Approved: 'success',
    Pending: 'warning',
    'Under Review': 'info',
    'Needs Changes': 'orange',
    Rejected: 'danger',
    Draft: 'default',
  };

  return (
    <Badge variant={variantMap[status]} size="sm">
      {status}
    </Badge>
  );
};
