import React from 'react';
import { Building2 } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  action?: React.ReactNode;
  headingLevel?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
  headingLevel = 'h2',
  className = '',
}) => {
  const HeadingTag = headingLevel;
  const headingSize =
    headingLevel === 'h1' ? 'text-2xl font-bold' : 'text-lg font-semibold';

  return (
    <div
      className={`bg-white border border-[#E5E7EB] rounded-xl p-10 text-center flex flex-col items-center justify-center ${className}`}
    >
      <div className="w-12 h-12 rounded-xl bg-[#FFF3EC] border border-[#FBD5BF] text-[#F26522] flex items-center justify-center mb-4">
        {icon || <Building2 className="w-6 h-6" />}
      </div>
      <HeadingTag className={`font-display ${headingSize} text-[#111111]`}>
        {title}
      </HeadingTag>
      {description && (
        <p className="mt-1.5 text-sm text-[#6B7280] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action ? (
        <div className="mt-5">{action}</div>
      ) : actionLabel && onAction ? (
        <div className="mt-5">
          <Button variant="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
