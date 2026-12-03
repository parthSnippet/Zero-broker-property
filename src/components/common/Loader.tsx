import React from 'react';

interface ButtonLoaderProps {
  size?: 'sm' | 'md';
  tone?: 'light' | 'orange' | 'dark';
  className?: string;
}

export const ButtonLoader: React.FC<ButtonLoaderProps> = ({
  size = 'sm',
  tone = 'light',
  className = '',
}) => {
  const sizeClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  const colorClass =
    tone === 'light'
      ? 'border-white/35 border-t-white'
      : tone === 'orange'
      ? 'border-[#F26522]/25 border-t-[#F26522]'
      : 'border-[#111111]/25 border-t-[#111111]';

  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block rounded-full border-2 animate-spin shrink-0 ${sizeClass} ${colorClass} ${className}`}
    />
  );
};

interface FullPageLoaderProps {
  message?: string;
  submessage?: string;
}

export const FullPageLoader: React.FC<FullPageLoaderProps> = ({
  message = 'Finding your perfect property...',
  submessage = 'ZERO BROKER PROPERTY · Direct Owner Discovery',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[70vh] w-full flex flex-col items-center justify-center bg-[#F7F7F5] px-4 py-12"
    >
      <div className="bg-white border border-[#E5E7EB] rounded-xl px-8 py-8 shadow-sm max-w-sm w-full flex flex-col items-center text-center">
        <div className="relative w-14 h-14 rounded-xl bg-[#FFF3EC] border border-[#FBD5BF] flex items-center justify-center animate-zbp-pulse">
          <img
            src="/logo-mark.svg"
            alt="ZERO BROKER PROPERTY"
            className="w-9 h-9 object-contain"
          />
        </div>

        <p className="mt-5 font-display text-base font-bold text-[#111111]">{message}</p>
        <p className="mt-1 text-xs text-[#6B7280]">{submessage}</p>

        <div className="mt-5 w-full h-1.5 rounded-full bg-[#F3F4F6] overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#F26522] to-[#FFB21A] animate-zbp-progress" />
        </div>
      </div>
    </div>
  );
};

interface SectionLoaderProps {
  message?: string;
  minHeight?: string;
  className?: string;
}

export const SectionLoader: React.FC<SectionLoaderProps> = ({
  message = 'Loading your dashboard...',
  minHeight = 'min-h-[240px]',
  className = '',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`w-full ${minHeight} bg-white border border-[#E5E7EB] rounded-xl flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <div className="w-11 h-11 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] flex items-center justify-center animate-zbp-pulse">
        <img src="/logo-mark.svg" alt="" className="w-7 h-7 object-contain" />
      </div>
      <p className="mt-3 text-sm font-semibold text-[#111111]">{message}</p>
      <div className="mt-3 w-40 h-1 rounded-full bg-[#F3F4F6] overflow-hidden">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#F26522] to-[#FFB21A] animate-zbp-progress" />
      </div>
    </div>
  );
};

interface TableLoaderProps {
  rows?: number;
  columns?: number;
  message?: string;
}

export const TableLoader: React.FC<TableLoaderProps> = ({
  rows = 4,
  columns = 4,
  message = 'Loading records...',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#E5E7EB] bg-[#F7F7F5] flex items-center gap-2.5">
        <img src="/logo-mark.svg" alt="" className="w-4 h-4 object-contain animate-zbp-pulse" />
        <span className="text-xs font-semibold text-[#6B7280]">{message}</span>
      </div>
      <div className="divide-y divide-[#E5E7EB]">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid gap-4 px-4 py-3.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((__, colIdx) => (
              <div
                key={colIdx}
                className="h-3.5 rounded bg-[#F3F4F6] animate-pulse"
                style={{ width: colIdx === 0 ? '85%' : '65%' }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
