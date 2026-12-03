import React from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  footer?: React.ReactNode;
  headingLevel?: 'h2' | 'h3';
  children: React.ReactNode;
}

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-2xl',
};

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  footer,
  headingLevel = 'h2',
  children,
}) => {
  if (!open) return null;
  const HeadingTag = headingLevel;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-zbp-backdrop-in"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-white border border-[#E5E7EB] rounded-xl w-full shadow-lg overflow-hidden animate-zbp-modal-in ${SIZE_CLASSES[size]}`}
      >
        <div className="px-6 pt-5 pb-4 border-b border-[#E5E7EB] flex items-start justify-between gap-4">
          <div>
            <HeadingTag className="font-display text-lg font-semibold text-[#111111]">{title}</HeadingTag>
            {subtitle && <p className="mt-1 text-xs text-[#6B7280]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F7F7F5] hover:text-[#111111]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">{children}</div>

        {footer && (
          <div className="px-6 py-4 bg-[#F7F7F5] border-t border-[#E5E7EB] flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
