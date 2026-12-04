import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`mb-4 sm:mb-5 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1 sm:gap-1.5 text-xs sm:text-sm text-[#6B7280]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isFirst = idx === 0;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1 sm:gap-1.5 min-w-0">
              {idx > 0 && (
                <ChevronRight
                  className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0"
                  aria-hidden="true"
                />
              )}
              {isLast || !item.to ? (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className="font-semibold text-[#111111] truncate max-w-[165px] min-[380px]:max-w-[220px] sm:max-w-[360px]"
                  title={item.label}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1 hover:text-[#F26522] transition-colors whitespace-nowrap"
                >
                  {isFirst && <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  <span>{item.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
