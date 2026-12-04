import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, PlusCircle, Send, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { propertyService } from '../../services/propertyService';
import { enquiryService } from '../../services/enquiryService';
import { formatINR } from '../../utils/formatters';
import { validateRequired } from '../../utils/validators';
import { ApprovalStatusTag, VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { ListingWizard } from './ListingWizard';
import { buildOwnerNavItems } from './ownerNav';
import { Property } from '../../types/marketplace';

export const OwnerDashboard: React.FC<{ initialTab?: string }> = ({
  initialTab = 'overview',
}) => {
  const { user } = useAuth();
  const {
    properties,
    deleteProperty,
    enquiries,
    sendChatMessage,
    visits,
    updateVisitStatus,
    toggleBoostProperty,
    updatePGBedCount,
    invoices,
    pushToast,
  } = useMarketplace();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || initialTab);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const ownerId = user?.id || 'OWN-201';
  const ownerListings = propertyService.getOwnerProperties(properties, ownerId);
  const ownerLeads = enquiryService.getEnquiriesForOwner(enquiries, properties, ownerId);
  const ownerVisits = enquiryService.getVisitsForOwner(visits, properties, ownerId);
  const pgListings = properties.filter((p) => p.intent === 'pg' && p.pgOptions);

  const stats = dashboardService.getOwnerStats({
    properties,
    enquiries,
    visits,
    ownerId,
  });

  const navItems = buildOwnerNavItems({
    listingsCount: stats.totalListings,
    leadsCount: stats.leadCount,
  });

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'overview' ? {} : { tab: tabId }, { replace: true });
  };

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
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      headerAction={
        <Link to="/owner/add">
          <Button variant="primary" size="small" icon={<PlusCircle className="w-3.5 h-3.5" />}>
            Add New Property
          </Button>
        </Link>
      }
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              Manage Your Properties
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Manage your flats, houses, single rooms, PG beds, and direct seeker enquiries with zero brokerage.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'My Listings', value: stats.totalListings, to: '/owner/properties' },
              { label: 'Pending Approval', value: stats.pendingApproval, tab: 'approval' },
              { label: 'Lead Inbox', value: stats.leadCount, to: '/owner/enquiries' },
              { label: 'Scheduled Visits', value: stats.visitCount, tab: 'visits' },
            ].map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => (k.to ? navigate(k.to) : handleSelectTab(k.tab!))}
                className="text-left bg-white border border-[#E5E7EB] rounded-xl p-3.5 sm:p-5 hover:border-[#F26522] transition-colors min-w-0"
              >
                <div className="text-xs text-[#6B7280]">{k.label}</div>
                <div className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F26522] tabular-nums">
                  {k.value}
                </div>
              </button>
            ))}
          </div>

          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-base font-bold text-[#111111]">
                Recent Listing Statuses
              </h2>
              <Link
                to="/owner/properties"
                className="text-xs font-semibold text-[#F26522] hover:underline"
              >
                Manage All Properties
              </Link>
            </div>
            <div className="space-y-3">
              {ownerListings.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 sm:p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-[#F26522] font-semibold">
                      {p.id} · {p.locality}
                    </div>
                    <div className="font-display text-sm font-bold text-[#111111]">{p.title}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <VerificationBadge level={p.verificationLevel} />
                    <ApprovalStatusTag status={p.approvalStatus} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              My Listings ({ownerListings.length})
            </h1>
            <Link to="/owner/add">
              <Button variant="primary" size="small">
                + Create Listing
              </Button>
            </Link>
          </div>
          <div className="space-y-3">
            {ownerListings.map((p) => (
              <Card
                key={p.id}
                padding="sm"
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 min-w-0">
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="w-full sm:w-24 h-40 sm:h-20 rounded-lg object-cover shrink-0 bg-[#F7F7F5]"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#6B7280]">
                      <span className="font-mono font-semibold text-[#F26522]">{p.id}</span>
                      <span>·</span>
                      <span>{p.propertyType}</span>
                      <span>·</span>
                      <span>{p.locality}</span>
                    </div>
                    <div className="font-display text-base font-bold text-[#111111] mt-0.5">
                      {p.title}
                    </div>
                    <div className="text-sm font-semibold text-[#111111] tabular-nums mt-1">
                      {formatINR(p.price, p.priceUnit)}
                    </div>
                    {p.moderationNote && (
                      <p className="mt-1 text-xs text-amber-800">Note: {p.moderationNote}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <ApprovalStatusTag status={p.approvalStatus} />
                  <Link to={`/owner/edit/${p.id}`}>
                    <Button variant="outline" size="small">
                      Edit
                    </Button>
                  </Link>
                  {p.approvalStatus === 'Approved' && (
                    <Link
                      to={p.intent === 'pg' ? `/pg/${p.id}` : `/property/${p.id}`}
                      className="px-3 py-1.5 rounded-lg bg-[#FFF3EC] text-[#F26522] text-xs font-semibold"
                    >
                      View Live
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteProperty(p.id)}
                    aria-label="Delete listing"
                    className="p-2 rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:text-red-700"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'edit' && (
        <div className="space-y-4">
          {!editingProperty ? (
            <Card padding="md" className="space-y-4">
              <h1 className="font-display text-xl font-bold text-[#111111]">
                Select a Listing to Edit
              </h1>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ownerListings.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setEditingProperty(p)}
                    className="p-4 rounded-lg border border-[#E5E7EB] text-left hover:border-[#F26522]"
                  >
                    <div className="text-xs font-mono text-[#F26522]">{p.id}</div>
                    <div className="font-display text-sm font-bold mt-0.5">{p.title}</div>
                  </button>
                ))}
              </div>
            </Card>
          ) : (
            <ListingWizard
              initialProperty={editingProperty}
              onComplete={() => {
                setEditingProperty(null);
                handleSelectTab('listings');
              }}
              onCancel={() => setEditingProperty(null)}
            />
          )}
        </div>
      )}

      {activeTab === 'approval' && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#111111]">
            Listing Approval Status Tracker
          </h1>
          <p className="text-sm text-[#6B7280]">
            Statuses sync automatically whenever an Administrator approves, rejects, or requests changes in the Admin Console.
          </p>
          <Table
            data={ownerListings}
            rowKey={(p) => p.id}
            columns={[
              {
                key: 'id',
                header: 'Property ID',
                render: (p) => (
                  <span className="font-mono text-xs font-semibold text-[#F26522]">{p.id}</span>
                ),
              },
              {
                key: 'title',
                header: 'Title & Locality',
                render: (p) => (
                  <div>
                    <div className="font-semibold text-[#111111]">{p.title}</div>
                    <div className="text-xs text-[#6B7280]">{p.locality}</div>
                  </div>
                ),
              },
              {
                key: 'verification',
                header: 'Verification',
                render: (p) => <VerificationBadge level={p.verificationLevel} />,
              },
              {
                key: 'status',
                header: 'Approval Status',
                render: (p) => <ApprovalStatusTag status={p.approvalStatus} />,
              },
              {
                key: 'note',
                header: 'Moderator Feedback',
                render: (p) => (
                  <span className="text-xs text-[#6B7280]">
                    {p.moderationNote || 'No issues reported'}
                  </span>
                ),
              },
            ]}
          />
        </div>
      )}

      {activeTab === 'leads' && (
        <div className="space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Owner Lead Inbox ({ownerLeads.length})
          </h1>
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
                  <span className="px-2.5 py-1 rounded-md bg-[#FFF3EC] text-[#F26522] text-xs font-semibold shrink-0">
                    {enq.status}
                  </span>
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
        </div>
      )}

      {activeTab === 'visits' && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#111111]">Property Visit Slots</h1>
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
                  <span className="px-2.5 py-1 rounded-md bg-[#FFF3EC] text-[#F26522] text-xs font-semibold">
                    {v.status}
                  </span>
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
      )}

      {activeTab === 'pg-inventory' && (
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              PG Bed Availability Inventory
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280]">
              Adjust available beds in real time — updates immediately on public PG Detail pages.
            </p>
          </div>
          {pgListings.map((pg) => (
            <Card key={pg.id} padding="md" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-xs text-[#F26522] font-semibold">{pg.id}</span>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">{pg.title}</h2>
                </div>
                <Link to={`/pg/${pg.id}`} className="text-xs font-semibold text-[#F26522] underline shrink-0">
                  Preview PG Page
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {pg.pgOptions?.map((opt) => (
                  <div
                    key={opt.label}
                    className="p-3.5 sm:p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#111111]">{opt.label}</div>
                      <div className="text-xs text-[#6B7280] tabular-nums">
                        {formatINR(opt.monthlyRent, 'month')} · {opt.bedsAvailable} / {opt.totalBeds} free
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updatePGBedCount(pg.id, opt.label, -1)}
                        className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-white font-bold"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-mono text-sm font-bold tabular-nums">
                        {opt.bedsAvailable}
                      </span>
                      <button
                        type="button"
                        onClick={() => updatePGBedCount(pg.id, opt.label, 1)}
                        className="w-8 h-8 rounded-lg border border-[#E5E7EB] bg-white font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#111111]">Listing Performance</h1>
          <Table
            data={ownerListings}
            rowKey={(p) => p.id}
            columns={[
              {
                key: 'listing',
                header: 'Listing',
                render: (p) => (
                  <div>
                    <div className="font-semibold text-[#111111]">{p.title}</div>
                    <div className="text-xs text-[#6B7280]">{p.id} · {p.locality}</div>
                  </div>
                ),
              },
              {
                key: 'views',
                header: 'Views',
                align: 'right',
                render: (p) => <span className="font-mono tabular-nums">{p.viewsCount}</span>,
              },
              {
                key: 'enquiries',
                header: 'Enquiries',
                align: 'right',
                render: (p) => (
                  <span className="font-mono tabular-nums">
                    {enquiries.filter((e) => e.propertyId === p.id).length}
                  </span>
                ),
              },
              {
                key: 'spotlight',
                header: 'Spotlight',
                render: (p) => (
                  <span className="text-xs font-semibold text-[#F26522]">
                    {p.isBoosted ? 'Boosted' : 'Standard Free'}
                  </span>
                ),
              },
            ]}
          />
        </div>
      )}

      {activeTab === 'boost' && (
        <div className="space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Boost &amp; Owner Services (Demo)
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            Simulated Spotlight boost prioritizes your verified listing in search results and generates a demo invoice.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ownerListings.map((p) => (
              <Card key={p.id} padding="sm" className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0">
                  <div className="text-xs font-mono text-[#F26522]">{p.id}</div>
                  <div className="font-display text-sm font-bold text-[#111111]">{p.title}</div>
                  <div className="text-xs text-[#6B7280] mt-1">
                    {p.isBoosted ? 'Active 14-Day Locality Spotlight' : 'Free Organic Listing'}
                  </div>
                </div>
                <Button
                  variant={p.isBoosted ? 'outline' : 'primary'}
                  size="small"
                  onClick={() => toggleBoostProperty(p.id)}
                >
                  {p.isBoosted ? 'Disable Boost' : 'Boost (₹499 Demo)'}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Invoices (Demo Billing)</h1>
          <Table
            data={invoices}
            rowKey={(inv) => inv.id}
            columns={[
              {
                key: 'id',
                header: 'Invoice ID',
                render: (inv) => (
                  <span className="font-mono text-xs font-semibold text-[#F26522]">{inv.id}</span>
                ),
              },
              {
                key: 'desc',
                header: 'Description',
                render: (inv) => <span>{inv.description}</span>,
              },
              {
                key: 'date',
                header: 'Date',
                render: (inv) => <span className="text-xs text-[#6B7280] tabular-nums">{inv.date}</span>,
              },
              {
                key: 'amount',
                header: 'Amount',
                align: 'right',
                render: (inv) => <span className="font-mono tabular-nums">{formatINR(inv.amount)}</span>,
              },
              {
                key: 'status',
                header: 'Status',
                render: (inv) => <span className="text-xs font-semibold text-[#111111]">{inv.status}</span>,
              },
            ]}
          />
        </div>
      )}

      {activeTab === 'referrals' && (
        <Card padding="md" className="max-w-2xl space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Owner Referrals</h1>
          <p className="text-xs sm:text-sm text-[#6B7280]">
            Invite fellow homeowners in Anand &amp; Vallabh Vidyanagar to list broker-free and earn a free 14-day Spotlight Boost credit.
          </p>
          <div className="p-3.5 sm:p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-sm sm:text-base font-bold text-[#F26522]">ZBP-RAMESH-201</span>
            <Button
              variant="primary"
              size="small"
              onClick={() => pushToast('Referral code copied to clipboard')}
            >
              Copy Code
            </Button>
          </div>
        </Card>
      )}

      {activeTab === 'settings' && (
        <Card padding="md" className="max-w-2xl space-y-4">
          <h1 className="font-display text-2xl font-bold text-[#111111]">Owner Profile Settings</h1>
          <div className="flex items-center gap-3 p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF]">
            <CheckCircle2 className="w-5 h-5 text-[#F26522]" />
            <div className="text-xs text-[#111111]">
              <strong>L2 Owner Verified</strong> — MGVCL Electricity Bill &amp; Aadhaar Masked ID matched for {user?.name || 'Rameshbhai Patel'}.
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">Owner Name</label>
              <input
                defaultValue={user?.name || 'Rameshbhai Patel'}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">Masked Phone</label>
              <input
                disabled
                value={user?.phone || '+91 98250 ••418'}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] text-sm font-mono"
              />
            </div>
          </div>
          <Button variant="primary" onClick={() => pushToast('Owner profile preferences updated')}>
            Save Profile
          </Button>
        </Card>
      )}
    </DashboardLayout>
  );
};
