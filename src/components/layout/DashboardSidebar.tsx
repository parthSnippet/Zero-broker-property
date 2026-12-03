import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { BrandLogo } from '../common/UIPrimitives';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
  to?: string;
}

interface DashboardSidebarProps {
  portalTitle: string;
  userName: string;
  userSubtitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onItemChosen?: () => void;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  portalTitle,
  userName,
  userSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  onItemChosen,
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onItemChosen?.();
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-5 border-b border-[#E5E7EB]">
        <Link to="/" className="inline-block">
          <BrandLogo variant="compact" />
        </Link>
        <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
          <div className="text-xs font-semibold text-[#F26522]">{portalTitle}</div>
          <div className="text-sm font-display font-bold text-[#111111] mt-0.5 truncate">
            {userName}
          </div>
          <div className="text-xs text-[#6B7280] truncate">{userSubtitle}</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const content = (
            <>
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badgeCount !== undefined && item.badgeCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#FFF3EC] text-[#F26522]'
                  }`}
                >
                  {item.badgeCount}
                </span>
              )}
            </>
          );

          const classes = `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            active
              ? 'bg-[#F26522] text-white'
              : 'text-[#6B7280] hover:bg-[#F7F7F5] hover:text-[#111111]'
          }`;

          if (item.to) {
            return (
              <Link
                key={item.id}
                to={item.to}
                onClick={() => onItemChosen?.()}
                className={classes}
              >
                {content}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onItemChosen?.();
              }}
              className={classes}
            >
              {content}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E5E7EB] space-y-2">
        <Link
          to="/"
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111111] hover:bg-[#F7F7F5]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Public Marketplace
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#6B7280] hover:text-red-700 hover:border-red-200 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          Logout &amp; Switch Role
        </button>
      </div>
    </div>
  );
};
