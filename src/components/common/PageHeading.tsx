import React from 'react';

export interface PageHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  size?: 'md' | 'lg';
  bordered?: boolean;
  className?: string;
}

export const PageHeading: React.FC<PageHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  action,
  size = 'md',
  bordered = false,
  className = '',
}) => {
  const titleSize =
    size === 'lg' ? 'text-xl sm:text-3xl' : 'text-xl sm:text-2xl';

  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 ${
        bordered ? 'pb-5 sm:pb-6 border-b border-[#E5E7EB]' : ''
      } ${className}`}
    >
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-xs font-semibold text-[#F26522] mb-1">{eyebrow}</p>
        )}
        <h1 className={`font-display ${titleSize} font-bold text-[#111111]`}>
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs sm:text-sm text-[#6B7280]">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
