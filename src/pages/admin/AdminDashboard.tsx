import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { ApprovalStatusTag } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { buildAdminNavItems } from './adminNav';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    properties,
    enquiries,
    users,
    reportsAppeals,
    tickets,
    docReviews,
    videoReviews,
    auditLogs,
  } = useMarketplace();

  const stats = dashboardService.getAdminStats({
    properties,
    enquiries,
    users,
    reportsAppeals,
    tickets,
    docReviews,
    videoReviews,
  });

  const pendingListings = properties.filter((p) => p.approvalStatus !== 'Approved');
  const navItems = buildAdminNavItems({
    pendingListings: stats.pendingListingsCount,
    pendingVerifications: stats.pendingVerifications,
    openReportsAndTickets: stats.openReportsAndTickets,
  });

  return (
    <DashboardLayout
      portalTitle="Admin & Moderation Console"
      userName={user?.name || 'Priya Nair'}
      userSubtitle={`${user?.id || 'ADM-001'} · Trust & Operations Lead · Anand`}
      navItems={navItems}
      activeTab="kpi"
      onSelectTab={() => {}}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Administration Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Real-time ZERO BROKER PROPERTY operations metrics across listings, moderation queues, enquiries, and field verification.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Total Properties', value: stats.totalProperties, to: '/admin/properties' },
            { label: 'Pending / Review Queue', value: stats.pendingListingsCount, to: '/admin/properties' },
            { label: 'Pending Verifications', value: stats.pendingVerifications, to: '/admin/verifications' },
            { label: 'Open Reports & Tickets', value: stats.openReportsAndTickets, to: '/admin/reports' },
          ].map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={() => navigate(k.to)}
              className="text-left bg-white border border-[#E5E7EB] rounded-xl p-3.5 sm:p-5 hover:border-[#F26522] transition-colors min-w-0"
            >
              <div className="text-xs font-medium text-[#6B7280]">{k.label}</div>
              <div className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F26522] tabular-nums">
                {k.value}
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base font-bold text-[#111111]">
                Moderation Attention Needed
              </h2>
              <Link
                to="/admin/properties"
                className="text-xs font-semibold text-[#F26522] hover:text-[#D95316] underline"
              >
                Open Queue
              </Link>
            </div>
            {pendingListings.length === 0 ? (
              <p className="text-sm text-[#6B7280]">All submitted properties have been moderated.</p>
            ) : (
              <div className="space-y-3">
                {pendingListings.map((p) => (
                  <div
                    key={p.id}
                    className="p-3 sm:p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-[#F26522]">{p.id}</div>
                      <div className="text-sm font-semibold text-[#111111]">{p.title}</div>
                    </div>
                    <ApprovalStatusTag status={p.approvalStatus} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base font-bold text-[#111111]">
                Latest Audit Activity
              </h2>
              <Link
                to="/admin/settings"
                className="text-xs font-semibold text-[#F26522] hover:text-[#D95316] underline"
              >
                View All Logs
              </Link>
            </div>
            <div className="space-y-2.5">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="text-xs pb-2.5 border-b border-[#E5E7EB] last:border-b-0 break-words">
                  <div className="font-semibold text-[#111111]">{log.action}</div>
                  <div className="text-[#6B7280] mt-0.5">
                    {log.target} · {log.actor} · {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};