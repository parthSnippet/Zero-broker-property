import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Inbox, PlusCircle, Send } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { enquiryService } from '../../services/enquiryService';
import { validateRequired } from '../../utils/validators';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { buildOwnerNavItems } from './ownerNav';

export const OwnerEnquiries: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    enquiries,
    sendChatMessage,
    visits,
    updateVisitStatus,
    pushToast,
  } = useMarketplace();

  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});

  const ownerId = user?.id || 'OWN-201';
  const ownerLeads = enquiryService.getEnquiriesForOwner(enquiries, properties, ownerId);
  const ownerVisits = enquiryService.getVisitsForOwner(visits, properties, ownerId);
  const stats = dashboardService.getOwnerStats({
    properties,
    enquiries,
    visits,
    ownerId,
  });

  const navItems = buildOwnerNavItems(
    {
      listingsCount: stats.totalListings,
      leadsCount: stats.leadCount,
    },
    true
  );

  const handleReply = (enquiryId: string) => {
    const txt = replyDrafts[enquiryId] || '';
    const err = validateRequired(txt, 'Reply message', 1);
    if (err) {
      setReplyErrors((prev) => ({ ...prev, [enquiryId]: err }));
      return;
    }
    setReplyErrors((prev) => {
      const next = { ...prev };
      delete next[enquiryId];
      return next;
    });
    sendChatMessage(enquiryId, 'owner', txt.trim());
    setReplyDrafts((prev) => ({ ...prev, [enquiryId]: '' }));
    pushToast('Reply sent to seeker');
  };

  return (
    <DashboardLayout
      portalTitle="Property Owner Portal"
      userName={user?.name || 'Rameshbhai Patel'}
      userSubtitle={`${ownerId} · ${user?.verificationLevel || 'L2'} Owner Verified · ${user?.locality || 'Vallabh Vidyanagar'}`}
      navItems={navItems}
      activeTab="leads"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/owner/add">
          <Button variant="primary" size="small" icon={<PlusCircle className="w-3.5 h-3.5" />}>
            Add Property
          </Button>
        </Link>
      }
    >
      <div className="space-y-8">
        <div className="space-y-4">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              Owner Lead Inbox ({ownerLeads.length})
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Respond directly to verified seekers and coordinate zero-brokerage property visits.
            </p>
          </div>

          {ownerLeads.length === 0 ? (
            <EmptyState
              icon={<Inbox className="w-6 h-6" />}
              title="No seeker enquiries yet"
              description="Once seekers enquire about your verified properties, messages will appear here."
            />
          ) : (
            <div className="space-y-4">
              {ownerLeads.map((enq) => (
                <Card key={enq.id} padding="sm" className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-mono font-semibold text-[#F26522]">
                        {enq.id} · {enq.propertyId} · {enq.createdAt}
                      </div>
                      <div className="font-display text-base font-bold text-[#111111] mt-0.5">
                        {enq.seekerName} ({enq.occupation})
                      </div>
                      <div className="text-xs text-[#6B7280]">
                        Property: {enq.propertyTitle} · Move-in: {enq.moveInDate}
                      </div>
                    </div>
                    <Badge variant="orange" size="sm">
                      {enq.status}
                    </Badge>
                  </div>

                  <div className="p-3 sm:p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] space-y-2">
                    {enq.messages.map((m) => (
                      <div key={m.id} className="text-sm break-words">
                        <span className="font-semibold text-[#F26522]">{m.senderName}: </span>
                        <span className="text-[#111111]">{m.text}</span>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleReply(enq.id);
                    }}
                    noValidate
                    className="space-y-1.5"
                  >
                    <div className="flex flex-col min-[380px]:flex-row gap-2">
                      <input
                        value={replyDrafts[enq.id] || ''}
                        onChange={(e) => {
                          setReplyDrafts((prev) => ({ ...prev, [enq.id]: e.target.value }));
                          if (replyErrors[enq.id]) {
                            setReplyErrors((prev) => {
                              const next = { ...prev };
                              delete next[enq.id];
                              return next;
                            });
                          }
                        }}
                        placeholder="Reply directly to seeker..."
                        className={`flex-1 min-w-0 h-10 px-3 rounded-lg border text-sm ${
                          replyErrors[enq.id] ? 'border-red-500' : 'border-[#E5E7EB]'
                        }`}
                      />
                      <Button
                        type="submit"
                        variant="primary"
                        icon={<Send className="w-3.5 h-3.5" />}
                        className="w-full min-[380px]:w-auto"
                      >
                        Reply
                      </Button>
                    </div>
                    {replyErrors[enq.id] && (
                      <p className="text-xs font-medium text-red-700">{replyErrors[enq.id]}</p>
                    )}
                  </form>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 pt-6 border-t border-[#E5E7EB]">
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#111111]">
            Scheduled Property Visit Slots ({ownerVisits.length})
          </h2>
          <div className="space-y-3">
            {ownerVisits.map((v) => (
              <Card
                key={v.id}
                padding="sm"
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono text-[#F26522] font-semibold">
                    {v.id} · {v.propertyId}
                  </div>
                  <div className="font-display text-base font-bold text-[#111111]">
                    {v.seekerName} — {v.propertyTitle}
                  </div>
                  <div className="text-xs text-[#6B7280] tabular-nums mt-0.5">
                    {v.date} · {v.slot}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="orange" size="sm">
                    {v.status}
                  </Badge>
                  {v.status === 'Requested' && (
                    <Button
                      variant="primary"
                      size="small"
                      onClick={() => updateVisitStatus(v.id, 'Confirmed')}
                    >
                      Confirm Slot
                    </Button>
                  )}
                  {v.status === 'Confirmed' && (
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => updateVisitStatus(v.id, 'Completed')}
                    >
                      Mark Visited
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
