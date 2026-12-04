import React, { useState } from 'react';
import { X } from 'lucide-react';
import { DashboardHeader } from '../components/layout/DashboardHeader';
import { DashboardNavItem, DashboardSidebar } from '../components/layout/DashboardSidebar';

interface DashboardLayoutProps {
  portalTitle: string;
  userName: string;
  userSubtitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  portalTitle,
  userName,
  userSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  headerAction,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const currentLabel = navItems.find((n) => n.id === activeTab)?.label || 'Overview';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#111111]">
      <div className="flex-1 flex relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-[#E5E7EB]">
          <div className="sticky top-0 h-screen">
            <DashboardSidebar
              portalTitle={portalTitle}
              userName={userName}
              userSubtitle={userSubtitle}
              navItems={navItems}
              activeTab={activeTab}
              onSelectTab={onSelectTab}
            />
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-xl z-10">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F7F7F5]"
              >
                <X className="w-5 h-5" />
              </button>
              <DashboardSidebar
                portalTitle={portalTitle}
                userName={userName}
                userSubtitle={userSubtitle}
                navItems={navItems}
                activeTab={activeTab}
                onSelectTab={onSelectTab}
                onItemChosen={() => setSidebarOpen(false)}
              />
            </aside>
          </div>
        )}

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          <DashboardHeader
            portalTitle={portalTitle}
            currentSectionLabel={currentLabel}
            onOpenMobileMenu={() => setSidebarOpen(true)}
            headerAction={headerAction}
          />
          <main className="flex-1 p-3.5 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
        </div>
      </div>
    </div>
  );
};