import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../routes/routeConfig';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

interface DashboardHeaderProps {
  portalTitle: string;
  currentSectionLabel: string;
  onOpenMobileMenu: () => void;
  headerAction?: React.ReactNode;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  portalTitle,
  currentSectionLabel,
  onOpenMobileMenu,
  headerAction,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-3.5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-4">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden h-8 w-8 sm:h-9 sm:w-9 inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#111111] hover:bg-[#F7F7F5] shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <div className="text-[11px] sm:text-xs text-[#6B7280] truncate">
            {portalTitle} / <span className="text-[#F26522] font-semibold">{currentSectionLabel}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {headerAction && <div className="shrink-0">{headerAction}</div>}
        {user && (
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E5E7EB]">
            <Badge variant="orange" size="sm">
              {ROLE_LABELS[user.role]}
            </Badge>
            <Button
              variant="ghost"
              size="small"
              onClick={handleLogout}
              icon={<LogOut className="w-3.5 h-3.5" />}
            >
              Logout
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
