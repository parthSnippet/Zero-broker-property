import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { SupportedLanguage } from '../../i18n/translations';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage, options, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeOption = options.find((opt) => opt.code === language) || options[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.nav.chooseLanguage}: ${activeOption.nativeLabel}`}
        title={t.nav.chooseLanguage}
        className={`inline-flex items-center gap-1 sm:gap-1.5 h-8 sm:h-9 px-2 min-[380px]:px-2.5 rounded-lg border text-[11px] min-[380px]:text-xs font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${
          open
            ? 'border-[#F26522] bg-[#FFF3EC] text-[#F26522]'
            : 'border-[#E5E7EB] bg-white text-[#111111] hover:border-[#F26522] hover:text-[#F26522]'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
        <span className="xl:hidden">{activeOption.shortCode}</span>
        <span className="hidden xl:inline">{activeOption.nativeLabel}</span>
        <ChevronDown
          className={`w-3 sm:w-3.5 h-3 sm:h-3.5 text-[#6B7280] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#F26522]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.nav.languageLabel}
          className="absolute right-0 mt-1.5 w-44 max-w-[calc(100vw-1.5rem)] rounded-xl border border-[#E5E7EB] bg-white shadow-lg p-1.5 z-50 animate-zbp-drawer-in"
        >
          <div className="px-2.5 py-1 text-[11px] font-medium text-[#6B7280]">
            {t.nav.chooseLanguage}
          </div>
          {options.map((opt) => {
            const isSelected = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.code)}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFF3EC] text-[#F26522] font-semibold'
                    : 'text-[#111111] hover:bg-[#F7F7F5]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[10px] font-bold text-[#6B7280] w-5 shrink-0">
                    {opt.shortCode}
                  </span>
                  <span className="truncate">{opt.nativeLabel}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#F26522] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
