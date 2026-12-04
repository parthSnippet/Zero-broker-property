import React from 'react';

export interface CardProps {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
  radius?: 'md' | 'lg' | 'xl';
  shadow?: 'none' | 'xs' | 'sm' | 'md';
  background?: 'white' | 'canvas' | 'tint' | 'dark';
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

const PADDING_MAP = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-4 sm:p-8',
};

const RADIUS_MAP = {
  md: 'rounded-lg',
  lg: 'rounded-xl',
  xl: 'rounded-2xl',
};

const SHADOW_MAP = {
  none: '',
  xs: 'shadow-xs',
  sm: 'shadow-sm',
  md: 'shadow-md',
};

const BG_MAP = {
  white: 'bg-white text-[#111111]',
  canvas: 'bg-[#F7F7F5] text-[#111111]',
  tint: 'bg-[#FFF3EC] text-[#111111]',
  dark: 'bg-[#111111] text-white',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  border = true,
  radius = 'lg',
  shadow = 'none',
  background = 'white',
  header,
  footer,
  className = '',
  children,
}) => {
  const borderClass = border
    ? background === 'tint'
      ? 'border border-[#FBD5BF]'
      : background === 'dark'
      ? 'border border-white/10'
      : 'border border-[#E5E7EB]'
    : '';

  return (
    <div
      className={[
        BG_MAP[background],
        RADIUS_MAP[radius],
        SHADOW_MAP[shadow],
        borderClass,
        padding !== 'none' && !header && !footer ? PADDING_MAP[padding] : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {header && (
        <div
          className={`border-b ${
            background === 'tint' ? 'border-[#FBD5BF]' : 'border-[#E5E7EB]'
          } ${padding === 'sm' ? 'px-3.5 sm:px-4 py-3' : 'px-4 sm:px-6 py-3.5 sm:py-4'}`}
        >
          {header}
        </div>
      )}
      <div className={header || footer ? PADDING_MAP[padding] : ''}>{children}</div>
      {footer && (
        <div
          className={`border-t ${
            background === 'tint' ? 'border-[#FBD5BF]' : 'border-[#E5E7EB]'
          } ${padding === 'sm' ? 'px-3.5 sm:px-4 py-3' : 'px-4 sm:px-6 py-3.5 sm:py-4'}`}
        >
          {footer}
        </div>
      )}
    </div>
  );
};
