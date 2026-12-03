import React from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  requiredMark?: boolean;
  options?: SelectOption[];
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  containerClassName?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  requiredMark = false,
  options,
  error,
  helperText,
  icon,
  fullWidth = true,
  containerClassName = '',
  className = '',
  id,
  children,
  ...rest
}) => {
  const generatedId = React.useId();
  const selectId = id || generatedId;

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${containerClassName}`}>
      {label && (
        <label
          htmlFor={selectId}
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
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none flex items-center">
            {icon}
          </span>
        )}
        <select
          id={selectId}
          className={[
            'w-full h-10 rounded-lg bg-white border text-sm text-[#111111] transition-colors focus:outline-none',
            icon ? 'pl-9 pr-3' : 'px-3',
            error
              ? 'border-red-400 focus:border-red-600'
              : 'border-[#E5E7EB] focus:border-[#F26522]',
            className,
          ]
            .filter(Boolean)
            .join(' ')}
          {...rest}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-700">{error}</p>}
      {!error && helperText && <p className="mt-1 text-xs text-[#6B7280]">{helperText}</p>}
    </div>
  );
};
