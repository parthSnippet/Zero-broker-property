import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { BrandLogo } from '../common/UIPrimitives';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-white border-t border-[#E5E7EB] text-[#111111] mt-10 sm:mt-14">
      <div className="zbp-container py-8 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
        <div>
          <BrandLogo variant="footer" />
          <p className="mt-3 sm:mt-4 text-sm text-[#6B7280] leading-relaxed">{t.footer.tagline}</p>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold text-[#111111] mb-3 sm:mb-4">
            {t.footer.col1}
          </h2>
          <ul className="space-y-2.5 text-sm text-[#6B7280]">
            <li><Link to="/buy" className="hover:text-[#F26522] transition-colors">{t.footer.buyProperty}</Link></li>
            <li><Link to="/rent" className="hover:text-[#F26522] transition-colors">{t.footer.rentProperty}</Link></li>
            <li><Link to="/rooms" className="hover:text-[#F26522] transition-colors">{t.footer.findRoom}</Link></li>
            <li><Link to="/pg" className="hover:text-[#F26522] transition-colors">{t.footer.findPg}</Link></li>
            <li><Link to="/roommates" className="hover:text-[#F26522] transition-colors">{t.footer.findRoommate}</Link></li>
            <li><Link to="/list-property" className="hover:text-[#F26522] transition-colors">{t.footer.sellListProperty}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold text-[#111111] mb-3 sm:mb-4">
            {t.footer.col2}
          </h2>
          <ul className="space-y-2.5 text-sm text-[#6B7280]">
            <li><Link to="/how-verification-works" className="hover:text-[#F26522] transition-colors">{t.footer.howVerificationWorks}</Link></li>
            <li><Link to="/no-broker-policy" className="hover:text-[#F26522] transition-colors">{t.footer.noBrokerPolicy}</Link></li>
            <li><Link to="/pricing" className="hover:text-[#F26522] transition-colors">{t.footer.pricing}</Link></li>
            <li><Link to="/faqs" className="hover:text-[#F26522] transition-colors">{t.footer.faqs}</Link></li>
            <li><Link to="/report-property" className="hover:text-[#F26522] transition-colors">{t.footer.reportProperty}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold text-[#111111] mb-3 sm:mb-4">
            {t.footer.col3}
          </h2>
          <ul className="space-y-2.5 text-sm text-[#6B7280]">
            <li><Link to="/about" className="hover:text-[#F26522] transition-colors">{t.footer.aboutUs}</Link></li>
            <li><Link to="/contact" className="hover:text-[#F26522] transition-colors">{t.footer.contactUs}</Link></li>
            <li><Link to="/privacy" className="hover:text-[#F26522] transition-colors">{t.footer.privacyPolicy}</Link></li>
            <li><Link to="/terms" className="hover:text-[#F26522] transition-colors">{t.footer.terms}</Link></li>
            <li><Link to="/sitemap" className="hover:text-[#F26522] transition-colors">{t.footer.sitemap}</Link></li>
            <li><Link to="/login" className="hover:text-[#F26522] transition-colors">{t.footer.login}</Link></li>
            <li><Link to="/register" className="hover:text-[#F26522] transition-colors">{t.footer.register}</Link></li>
          </ul>
        </div>
      </div>

      <div className="bg-[#F7F7F5] border-t border-[#E5E7EB]">
        <div className="zbp-container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B7280] text-center sm:text-left">
          <span>{t.footer.copyright}</span>
          <span>{t.footer.bottomTagline}</span>
        </div>
      </div>
    </footer>
  );
};
