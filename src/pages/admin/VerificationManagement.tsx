import React from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { buildAdminNavItems } from './adminNav';

export const VerificationManagement: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    enquiries,
    users,
    reportsAppeals,
    tickets,
    docReviews,
    reviewDocument,
    videoReviews,
    reviewVideo,
    fieldVisits,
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
      activeTab="verifications"
      onSelectTab={() => {}}
    >
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Verification &amp; Field Dispatch Management
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Review L2 utility documents, L3 walkthrough videos, and L4 field inspection assignments.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">
            Document Review Queue ({docReviews.length})
          </h2>
          {docReviews.map((d) => (
            <Card
              key={d.id}
              padding="sm"
              className="flex flex-wrap items-center justify-between gap-3 sm:gap-4"
            >
              <div className="min-w-0">
                <div className="text-xs font-mono text-[#F26522] font-semibold">
                  {d.id} · {d.docType}
                </div>
                <div className="font-display text-base font-bold text-[#111111]">
                  {d.userName} ({d.userId})
                </div>
                <div className="text-xs text-[#6B7280]">Submitted {d.submittedAt}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    d.status === 'Approved'
                      ? 'success'
                      : d.status === 'Rejected'
                      ? 'danger'
                      : 'warning'
                  }
                  size="sm"
                >
                  {d.status}
                </Badge>
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => reviewDocument(d.id, 'Approved')}
                >
                  Approve Doc
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => reviewDocument(d.id, 'Rejected')}
                  className="border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                >
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">
            Walkthrough Video Review Queue ({videoReviews.length})
          </h2>
          {videoReviews.map((v) => (
            <Card
              key={v.id}
              padding="sm"
              className="flex flex-wrap items-center justify-between gap-3 sm:gap-4"
            >
              <div className="min-w-0">
                <div className="text-xs font-mono text-[#F26522] font-semibold">
                  {v.id} · {v.propertyId} · {v.durationSec}s Walkthrough
                </div>
                <div className="font-display text-base font-bold text-[#111111]">
                  {v.propertyTitle}
                </div>
                <div className="text-xs text-[#6B7280]">
                  Owner: {v.ownerName} · Submitted {v.submittedAt}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    v.status === 'Approved'
                      ? 'success'
                      : v.status === 'Rejected'
                      ? 'danger'
                      : 'warning'
                  }
                  size="sm"
                >
                  {v.status}
                </Badge>
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => reviewVideo(v.id, 'Approved')}
                >
                  Approve Video
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => reviewVideo(v.id, 'Rejected')}
                  className="border-red-200 bg-red-50 text-red-700 hover:bg-red-100"
                >
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Field Visits Dispatch ({fieldVisits.length})
          </h2>
          {fieldVisits.map((fv) => (
            <Card
              key={fv.id}
              padding="sm"
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs font-mono font-semibold text-[#F26522]">
                  {fv.id} · {fv.propertyId} · {fv.scheduledDate}
                </div>
                <div className="font-display text-base font-bold text-[#111111]">
                  {fv.propertyTitle}
                </div>
                <div className="text-xs text-[#6B7280]">
                  {fv.address} · Agent: Chirag Parmar
                </div>
              </div>
              <Badge
                variant={
                  fv.result === 'Passed'
                    ? 'success'
                    : fv.result === 'Failed'
                    ? 'danger'
                    : 'orange'
                }
                size="sm"
              >
                {fv.result}
              </Badge>
            </Card>
          ))}
        </section>
      </div>
    </DashboardLayout>
  );
};
