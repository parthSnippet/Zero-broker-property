import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, CheckCircle2, Info, X } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';

export { VerificationBadge, ApprovalStatusTag } from './Badge';
export { ConfirmDialog as ConfirmModal } from './ConfirmDialog';

export const BRAND_LOGO_DESKTOP_PATH = '/brand-logo-desktop.svg';
export const BRAND_LOGO_MOBILE_PATH = '/brand-logo-mobile.svg';
export const BRAND_LOGO_FULL_PATH = '/brand-logo-full.svg';
export const BRAND_LOGO_PATH = BRAND_LOGO_FULL_PATH;

interface BrandLogoProps {
  variant?: 'header' | 'footer' | 'prominent' | 'compact';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'header' }) => {
  if (variant === 'header') {
    return (
      <span className="inline-flex items-center whitespace-nowrap shrink-0 select-none max-w-full">
        <img
          src={BRAND_LOGO_MOBILE_PATH}
          alt="ZERO BROKER — Buy | Sell | Rent"
          width={300}
          height={62}
          decoding="async"
          className="block sm:hidden h-7 min-[360px]:h-8 min-[400px]:h-9 w-auto max-w-[108px] min-[360px]:max-w-[130px] min-[400px]:max-w-[148px] object-contain shrink-0"
        />
        <img
          src={BRAND_LOGO_DESKTOP_PATH}
          alt="ZERO BROKER PROPERTY — Buy | Sell | Rent"
          width={336}
          height={78}
          decoding="async"
          className="hidden sm:block h-12 lg:h-[52px] w-auto max-w-[235px] object-contain shrink-0"
        />
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span className="inline-flex items-center whitespace-nowrap shrink-0 select-none max-w-full">
        <img
          src={BRAND_LOGO_DESKTOP_PATH}
          alt="ZERO BROKER PROPERTY — Buy | Sell | Rent"
          width={336}
          height={78}
          decoding="async"
          className="h-9 sm:h-12 w-auto max-w-[180px] sm:max-w-[218px] object-contain shrink-0"
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center whitespace-nowrap shrink-0 select-none max-w-full">
      <img
        src={BRAND_LOGO_FULL_PATH}
        alt="ZERO BROKER PROPERTY — Buy | Sell | Rent"
        width={336}
        height={82}
        decoding="async"
        className="h-11 sm:h-16 w-auto max-w-[210px] sm:max-w-[280px] object-contain shrink-0"
      />
    </span>
  );
};

export const PropertyImage: React.FC<{
  src?: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [errored, setErrored] = React.useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#FFF3EC] text-[#111111] p-4 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 mb-1.5 text-[#F26522] opacity-80" />
        <span className="text-xs font-medium leading-snug line-clamp-2 text-[#6B7280]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={`object-cover ${className}`}
    />
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useMarketplace();
  const navigate = useNavigate();

  if (toasts.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Notifications"
      aria-live="polite"
      className="fixed top-3 right-3 sm:top-4 sm:right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-1.5rem)] sm:w-[380px] pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-start gap-3 bg-white border rounded-xl p-3.5 shadow-lg ${
            t.closing ? 'animate-zbp-toast-out' : 'animate-zbp-toast-in'
          } ${
            t.tone === 'error'
              ? 'border-red-200'
              : t.tone === 'warning'
              ? 'border-[#FDE68A]'
              : 'border-[#E5E7EB]'
          }`}
        >
          {t.tone === 'success' && <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />}
          {t.tone === 'info' && <Info className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />}
          {(t.tone === 'warning' || t.tone === 'error') && (
            <AlertTriangle className="w-5 h-5 text-[#FFB21A] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#111111] leading-snug">{t.title}</p>
            {t.description && (
              <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">{t.description}</p>
            )}
            {t.action && (
              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const target = t.action?.to;
                    t.action?.onClick?.();
                    dismissToast(t.id);
                    if (target) {
                      navigate(target);
                    }
                  }}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95316] transition-colors cursor-pointer"
                >
                  {t.action.label}
                </button>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-[#6B7280] hover:text-[#111111] p-1 rounded-md hover:bg-[#F7F7F5] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
