import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { validateRequired } from '../../utils/validators';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { buildAdminNavItems } from './adminNav';

export const Reports: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    enquiries,
    users,
    reportsAppeals,
    updateReportAppealStatus,
    tickets,
    resolveSupportTicket,
    docReviews,
    videoReviews,
  } = useMarketplace();

  const [ticketReplies, setTicketReplies] = useState<Record<string, string>>({});
  const [ticketErrors, setTicketErrors] = useState<Record<string, string>>({});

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
      activeTab="reports"
      onSelectTab={() => {}}
    >
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Reports, Appeals &amp; Support Helpdesk
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Investigate suspected broker reports, blocked number appeals, and user support requests.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">
            Reports &amp; Blocked Number Appeals ({reportsAppeals.length})
          </h2>
          {reportsAppeals.map((r) => (
            <Card
              key={r.id}
              padding="sm"
              className="flex flex-wrap items-center justify-between gap-3 sm:gap-4"
            >
              <div className="min-w-0">
                <div className="text-xs font-mono font-semibold text-[#F26522]">
                  {r.id} · {r.type} · {r.status}
                </div>
                <div className="font-display text-base font-bold text-[#111111] mt-0.5">
                  {r.targetTitle}
                </div>
                <div className="text-xs text-[#6B7280] mt-0.5">
                  Reason: {r.reason} · By {r.submittedBy} ({r.createdAt})
                </div>
                <p className="text-sm text-[#111111] mt-2 break-words">{r.details}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => updateReportAppealStatus(r.id, 'Resolved')}
                >
                  Resolve
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => updateReportAppealStatus(r.id, 'Dismissed')}
                >
                  Dismiss
                </Button>
              </div>
            </Card>
          ))}
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">
            Helpdesk Queue ({tickets.length})
          </h2>
          {tickets.map((t) => (
            <Card key={t.id} padding="sm" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <div className="min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#F26522]">
                    {t.id} · {t.userName} ({t.userRole})
                  </span>
                  <div className="font-display text-base font-bold text-[#111111]">{t.subject}</div>
                </div>
                <Badge
                  variant={t.status === 'Resolved' ? 'success' : 'orange'}
                  size="sm"
                >
                  {t.status}
                </Badge>
              </div>
              <p className="text-sm text-[#6B7280] break-words">{t.description}</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const note = ticketReplies[t.id] || '';
                  const err = validateRequired(note, 'Resolution note', 5);
                  if (err) {
                    setTicketErrors((prev) => ({ ...prev, [t.id]: err }));
                    return;
                  }
                  setTicketErrors((prev) => {
                    const next = { ...prev };
                    delete next[t.id];
                    return next;
                  });
                  resolveSupportTicket(t.id, 'Resolved', note.trim());
                }}
                noValidate
                className="space-y-1.5"
              >
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={ticketReplies[t.id] || ''}
                    onChange={(e) => {
                      setTicketReplies((prev) => ({ ...prev, [t.id]: e.target.value }));
                      if (ticketErrors[t.id]) {
                        setTicketErrors((prev) => {
                          const next = { ...prev };
                          delete next[t.id];
                          return next;
                        });
                      }
                    }}
                    placeholder="Resolution note for user (min 5 characters)..."
                    className={`w-full sm:flex-1 h-10 sm:h-9 px-3 rounded-lg border text-xs text-[#111111] focus:outline-none focus:border-[#F26522] ${
                      ticketErrors[t.id] ? 'border-red-500' : 'border-[#E5E7EB]'
                    }`}
                  />
                  <Button type="submit" variant="primary" size="small" className="w-full sm:w-auto">
                    Mark Resolved
                  </Button>
                </div>
                {ticketErrors[t.id] && (
                  <p className="text-xs font-medium text-red-700">{ticketErrors[t.id]}</p>
                )}
              </form>
            </Card>
          ))}
        </section>
      </div>
    </DashboardLayout>
  );
};
