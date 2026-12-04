import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../context/LanguageContext';
import { getDashboardRouteForRole, ROLE_LABELS } from '../../routes/routeConfig';
import { BrandLogo } from '../common/UIPrimitives';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileHintDismissed, setMobileHintDismissed] = useState(false);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setMobileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mobileOpen]);

  const navLinks = [
    { label: t.nav.browse, to: '/browse' },
    { label: t.nav.buy, to: '/buy' },
    { label: t.nav.rent, to: '/rent' },
    { label: t.nav.roomsPg, to: '/pg' },
    { label: t.nav.roommates, to: '/roommates' },
  ];

  const listPropertyTarget = isAuthenticated
    ? '/owner/add'
    : '/login?next=/owner/add&intent=owner';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="zbp-container h-[60px] sm:h-[72px] flex items-center justify-between gap-2 sm:gap-5 lg:gap-6">
        <Link
          to="/"
          aria-label="ZERO BROKER PROPERTY Home"
          className="min-w-0 shrink flex items-center transition-transform duration-200 hover:scale-[1.015] active:scale-[0.99]"
        >
          <BrandLogo variant="header" />
        </Link>

        <nav
          aria-label="Public navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-[#6B7280]"
        >
          {navLinks.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                data-active={isActive ? 'true' : 'false'}
                className={`zbp-nav-link whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#111111] ${
                  isActive ? 'text-[#F26522] font-semibold' : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {isAuthenticated && user ? (
              <>
                <div className="hidden xl:inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5]">
                  <User className="w-3.5 h-3.5 text-[#F26522]" />
                  <span className="text-xs font-semibold text-[#111111] max-w-[110px] truncate">
                    {user.name}
                  </span>
                  <Badge variant="orange" size="sm">
                    {ROLE_LABELS[user.role]}
                  </Badge>
                </div>
                <Link
                  to={getDashboardRouteForRole(user.role)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#F26522]/40 bg-[#FFF3EC] text-[#F26522] text-xs xl:text-sm font-semibold hover:bg-[#F26522] hover:text-white active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.nav.management}</span>
                </Link>
                <Button
                  variant="outline"
                  size="small"
                  onClick={handleLogout}
                  icon={<LogOut className="w-3.5 h-3.5" />}
                >
                  {t.nav.logout}
                </Button>
              </>
            ) : (
              <Link
                to="/login"
                className={`px-4 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap ${
                  location.pathname === '/login'
                    ? 'border-[#F26522] text-[#F26522] bg-[#FFF3EC]'
                    : 'border-[#E5E7EB] text-[#111111] hover:border-[#F26522] hover:text-[#F26522]'
                }`}
              >
                {t.nav.login}
              </Link>
            )}

            <Link
              to={listPropertyTarget}
              className="inline-flex items-center justify-center px-3.5 xl:px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs xl:text-sm font-semibold hover:bg-[#D95316] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0"
            >
              {t.nav.listProperty}
            </Link>
          </div>

          {isAuthenticated && user && (
            <Link
              to={getDashboardRouteForRole(user.role)}
              aria-label={t.nav.goToManagement}
              title={t.nav.goToManagement}
              className="md:hidden inline-flex items-center gap-1 min-[380px]:gap-1.5 h-8 sm:h-9 px-2 min-[380px]:px-2.5 rounded-lg border border-[#F26522]/40 bg-[#FFF3EC] text-[#F26522] text-[11px] min-[380px]:text-xs font-semibold hover:bg-[#F26522] hover:text-white active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0"
            >
              <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
              <span>{t.nav.manageShort}</span>
            </Link>
          )}

          <LanguageSwitcher />

          <div ref={mobileMenuRef} className="relative md:hidden shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className={`h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-lg border active:scale-95 transition-all duration-150 cursor-pointer ${
                mobileOpen
                  ? 'border-[#F26522] bg-[#FFF3EC] text-[#F26522]'
                  : 'border-[#E5E7EB] bg-white text-[#111111] hover:border-[#F26522] hover:text-[#F26522]'
              }`}
            >
              {mobileOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {mobileOpen && (
              <div
                role="menu"
                aria-label="Mobile navigation menu"
                className="absolute right-0 mt-1.5 w-60 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white shadow-lg p-1.5 z-50 animate-zbp-drawer-in"
              >
                <div className="px-2.5 py-1 text-[11px] font-medium text-[#6B7280]">
                  Navigation
                </div>

                {navLinks.map((item) => {
                  const isActive = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setMobileOpen(false)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#FFF3EC] text-[#F26522] font-semibold'
                          : 'text-[#111111] hover:bg-[#F7F7F5]'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {isActive && <Check className="w-3.5 h-3.5 text-[#F26522] shrink-0" />}
                    </Link>
                  );
                })}

                <div className="my-1.5 border-t border-[#E5E7EB]" />

                <div className="space-y-1.5 px-1 pb-1">
                  {isAuthenticated && user ? (
                    <>
                      <div className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg bg-[#F7F7F5] text-xs font-semibold text-[#111111]">
                        <span className="truncate">{user.name}</span>
                        <Badge variant="orange" size="sm">
                          {ROLE_LABELS[user.role]}
                        </Badge>
                      </div>
                      <Link
                        to={getDashboardRouteForRole(user.role)}
                        role="menuitem"
                        onClick={() => setMobileOpen(false)}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-[#F26522]/40 bg-[#FFF3EC] text-[#F26522] text-xs font-semibold hover:bg-[#F26522] hover:text-white transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{t.nav.goToManagement}</span>
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111111] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>{t.nav.logout}</span>
                      </button>
                    </>
                  ) : (
                    <Link
                      to="/login"
                      role="menuitem"
                      onClick={() => setMobileOpen(false)}
                      className={`block py-2 px-2.5 rounded-lg border text-xs font-semibold text-center transition-colors ${
                        location.pathname === '/login'
                          ? 'border-[#F26522] text-[#F26522] bg-[#FFF3EC]'
                          : 'border-[#E5E7EB] text-[#111111] hover:bg-[#F7F7F5]'
                      }`}
                    >
                      {t.nav.login}
                    </Link>
                  )}

                  <Link
                    to={listPropertyTarget}
                    role="menuitem"
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 px-2.5 rounded-lg text-xs font-semibold bg-[#F26522] text-white text-center hover:bg-[#D95316] transition-colors"
                  >
                    {t.nav.listPropertyMobile}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isAuthenticated && user && !mobileHintDismissed && (
        <div className="md:hidden border-t border-[#FBD5BF] bg-[#FFF3EC] zbp-container py-1.5 flex items-center justify-between gap-2 text-xs">
          <Link
            to={getDashboardRouteForRole(user.role)}
            className="flex items-center gap-1.5 min-w-0 text-[#111111] font-medium hover:text-[#F26522]"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
            <span className="leading-snug line-clamp-2 sm:truncate">{t.nav.mobileManageHint}</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileHintDismissed(true)}
            aria-label="Dismiss management hint"
            className="p-1 rounded text-[#6B7280] hover:text-[#111111] shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </header>
  );
};
