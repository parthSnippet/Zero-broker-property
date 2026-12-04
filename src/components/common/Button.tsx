import React from 'react';
import { ButtonLoader } from './Loader';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success'
  | 'link';

export type ButtonSize = 'small' | 'medium' | 'large';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#F26522] text-white border border-transparent hover:bg-[#D95316] shadow-xs',
  secondary:
    'bg-[#111111] text-white border border-transparent hover:bg-[#262626]',
  outline:
    'bg-white text-[#111111] border border-[#E5E7EB] hover:border-[#F26522] hover:text-[#F26522]',
  ghost:
    'bg-transparent text-[#6B7280] border border-transparent hover:bg-[#F7F7F5] hover:text-[#111111]',
  danger:
    'bg-red-700 text-white border border-transparent hover:bg-red-800',
  success:
    'bg-emerald-700 text-white border border-transparent hover:bg-emerald-800',
  link:
    'bg-transparent text-[#F26522] border border-transparent hover:text-[#D95316] hover:underline px-0 py-0 h-auto',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  small: 'min-h-8 py-1.5 px-3 text-xs rounded-lg gap-1.5',
  medium: 'min-h-10 py-2 px-4 text-sm rounded-lg gap-2',
  large: 'min-h-11 py-2.5 px-5 text-sm rounded-lg gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  iconPosition = 'left',
  type = 'button',
  className = '',
  children,
  ...rest
}) => {
  const isDisabled = disabled || loading;
  const loaderTone =
    variant === 'outline' || variant === 'ghost' || variant === 'link' ? 'orange' : 'light';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center font-semibold transition-all duration-150 ease-out active:scale-[0.98] disabled:active:scale-100 whitespace-normal sm:whitespace-nowrap text-center leading-snug max-w-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        variant === 'link' ? 'text-xs gap-1' : SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading && <ButtonLoader size={size === 'small' ? 'sm' : 'md'} tone={loaderTone} />}
      {!loading && icon && iconPosition === 'left' && (
        <span className="inline-flex items-center shrink-0">{icon}</span>
      )}
      {children}
      {!loading && icon && iconPosition === 'right' && (
        <span className="inline-flex items-center shrink-0">{icon}</span>
      )}
    </button>
  );
};
