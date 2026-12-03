import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  requiredMark?: boolean;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  rightElement?: React.ReactNode;
  prefixText?: string;
  fullWidth?: boolean;
  containerClassName?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  requiredMark = false,
  error,
  helperText,
  icon,
  rightElement,
  prefixText,
  fullWidth = true,
  containerClassName = '',
  className = '',
  id,
  ...rest
}) => {
  const generatedId = React.useId();
  const inputId = id || generatedId;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-[#6B7280] mb-1.5"
        >
          {label}
          {requiredMark && (
            <span className="text-red-600 font-bold ml-0.5" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="relative flex items-stretch">
        {prefixText && (
          <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-[#E5E7EB] bg-[#F7F7F5] text-sm font-mono text-[#6B7280] shrink-0">
            {prefixText}
          </span>
        )}
        {icon && !prefixText && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6B7280] pointer-events-none flex items-center">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={[
            'w-full h-10 bg-white border text-sm text-[#111111] placeholder:text-[#6B7280]/75 transition-colors focus:outline-none',
            prefixText ? 'rounded-r-lg px-3' : 'rounded-lg',
            icon && !prefixText ? 'pl-9' : !prefixText ? 'pl-3' : '',
            rightElement ? 'pr-10' : !prefixText ? 'pr-3' : '',
            error
              ? 'border-red-400 focus:border-red-600'
              : 'border-[#E5E7EB] focus:border-[#F26522]',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        />
        {rightElement && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
            {rightElement}
          </span>
        )}
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-700">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-[#6B7280]">{helperText}</p>}
    </div>
  );
};
