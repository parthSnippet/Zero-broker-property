import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Send, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { ANAND_LOCALITIES } from '../../mock';
import { formatINR } from '../../utils/formatters';
import { validateDateNotPast, validateRequired } from '../../utils/validators';
import { PropertyCard } from '../../components/property/PropertyCard';
import { VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeading } from '../../components/common/PageHeading';
import { buildSeekerNavItems } from './seekerNav';
import { AnandLocality } from '../../types/marketplace';

export const SeekerDashboard: React.FC<{ initialTab?: string }> = ({
  initialTab = 'overview',
}) => {
  const { user } = useAuth();
  const {
    properties,
    savedPropertyIds,
    savedSearches,
    deleteSavedSearch,
    enquiries,
    sendChatMessage,
    visits,
    updateVisitStatus,
    bookVisit,
    roommates,
    toggleRoommateConnect,
    myRoommateProfile,
    updateMyRoommateProfile,
    reviews,
    addReview,
    tickets,
    createSupportTicket,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    pushToast,
  } = useMarketplace();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || initialTab);

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [selectedChatId, setSelectedChatId] = useState<string>(enquiries[0]?.id || '');
  const [chatInput, setChatInput] = useState('');

  const [visitPropId, setVisitPropId] = useState('PROP-1002');
  const [visitDate, setVisitDate] = useState('2026-12-04');
  const [visitSlot, setVisitSlot] = useState('05:00 PM – 05:30 PM');

  const [rmForm, setRmForm] = useState(myRoommateProfile);

  const [revPropId, setRevPropId] = useState('PROP-1001');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');

  const [tktCategory, setTktCategory] = useState('Rent Agreement Guidance');
  const [tktSubject, setTktSubject] = useState('');
  const [tktDesc, setTktDesc] = useState('');

  const [maskPhone, setMaskPhone] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const [chatError, setChatError] = useState('');
  const [visitError, setVisitError] = useState('');
  const [rmErrors, setRmErrors] = useState<{
    name?: string;
    institutionOrCompany?: string;
    budgetMax?: string;
    bio?: string;
  }>({});
  const [revError, setRevError] = useState('');
  const [tktErrors, setTktErrors] = useState<{
    subject?: string;
    description?: string;
  }>({});

  const seekerEnquiries = enquiries;
  const savedProperties = properties.filter((p) => savedPropertyIds.includes(p.id));
  const seekerNotifications = notifications.filter(
    (n) => n.targetRole === 'seeker' || n.targetRole === 'all'
  );
  const unreadCount = seekerNotifications.filter((n) => !n.read).length;
  const approvedProperties = properties.filter((p) => p.approvalStatus === 'Approved');

  const stats = dashboardService.getSeekerStats({
    enquiries: seekerEnquiries,
    savedIds: savedPropertyIds,
    visits,
    roommates,
  });

  const navItems = buildSeekerNavItems({
    enquiriesCount: stats.activeEnquiries,
    savedCount: stats.savedCount,
    visitsCount: stats.upcomingVisits,
    unreadNotifications: unreadCount,
  });

  const activeChat =
    seekerEnquiries.find((e) => e.id === selectedChatId) || seekerEnquiries[0];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'overview' ? {} : { tab: tabId }, { replace: true });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChat) return;
    const err = validateRequired(chatInput, 'Message', 1);
    if (err) {
      setChatError(err);
      return;
    }
    setChatError('');
    sendChatMessage(activeChat.id, 'seeker', chatInput.trim());
    setChatInput('');
  };

  return (
    <DashboardLayout
      portalTitle="Property Seeker Portal"
      userName={user?.name || 'Aarav Joshi'}
      userSubtitle={`${user?.phone || '+91 97240 00112'} · ${user?.verificationLevel || 'L1'} Verified Seeker`}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      headerAction={
        <Link to="/browse">
          <Button variant="primary" size="small" icon={<Search className="w-3.5 h-3.5" />}>
            Browse Homes
          </Button>
        </Link>
      }
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <PageHeading
            title="Your Property Search Dashboard"
            subtitle={`Welcome back, ${user?.name || 'Aarav Joshi'} — track your direct owner enquiries, scheduled visits, and roommate matches across Anand.`}
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { label: 'Active Enquiries', value: stats.activeEnquiries, to: '/seeker/enquiries' },
              { label: 'Saved Listings', value: stats.savedCount, to: '/seeker/saved' },
              { label: 'Upcoming Visits', value: stats.upcomingVisits, tab: 'visits' },
              { label: 'Roommate Matches', value: stats.roommateMatches, tab: 'rm-matches' },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => (stat.to ? navigate(stat.to) : handleSelectTab(stat.tab!))}
                className="text-left bg-white border border-[#E5E7EB] rounded-xl p-3.5 sm:p-5 hover:border-[#F26522] transition-colors min-w-0"
              >
                <div className="text-xs text-[#6B7280]">{stat.label}</div>
                <div className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F26522] tabular-nums">
                  {stat.value}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <Card padding="md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-base font-bold text-[#111111]">Recent Enquiries</h2>
                <Link
                  to="/seeker/enquiries"
                  className="text-xs font-semibold text-[#F26522] hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {seekerEnquiries.slice(0, 3).map((enq) => (
                  <div
                    key={enq.id}
                    className="p-3 sm:p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#111111] truncate">
                        {enq.propertyTitle}
                      </div>
                      <div className="text-xs text-[#6B7280] mt-0.5 truncate">
                        {enq.id} · Owner: {enq.ownerName}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#F26522] shrink-0">
                      {enq.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card padding="md">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-display text-base font-bold text-[#111111]">Upcoming Visits</h2>
                <button
                  type="button"
                  onClick={() => handleSelectTab('visits')}
                  className="text-xs font-semibold text-[#F26522] hover:underline"
                >
                  Manage
                </button>
              </div>
              <div className="space-y-3">
                {visits.slice(0, 3).map((v) => (
                  <div
                    key={v.id}
                    className="p-3 sm:p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[#111111] truncate">
                        {v.propertyTitle}
                      </div>
                      <div className="text-xs text-[#6B7280] mt-0.5 tabular-nums truncate">
                        {v.date} · {v.slot}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#F26522] shrink-0">
                      {v.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'chats' && (
        <div className="space-y-4">
          <PageHeading
            title="Direct Owner Messages"
            subtitle="Privacy-masked direct conversations with property owners in Anand."
          />
          <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[520px]">
            <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E5E7EB] p-3 space-y-1.5">
              <h2 className="px-2 py-1.5 text-xs font-semibold text-[#6B7280]">
                Owner Conversations ({seekerEnquiries.length})
              </h2>
            {seekerEnquiries.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setSelectedChatId(e.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  activeChat?.id === e.id ? 'bg-[#FFF3EC] text-[#F26522]' : 'hover:bg-[#F7F7F5]'
                }`}
              >
                <div className="text-sm font-semibold truncate">{e.ownerName}</div>
                <div className="text-xs text-[#6B7280] truncate">{e.propertyTitle}</div>
              </button>
            ))}
          </div>

          <div className="md:col-span-8 flex flex-col">
            {activeChat ? (
              <>
                <div className="p-3.5 sm:p-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-[#111111]">
                      {activeChat.ownerName} · {activeChat.propertyId}
                    </div>
                    <div className="text-xs text-[#6B7280]">{activeChat.propertyTitle}</div>
                  </div>
                  <span className="text-xs text-[#F26522] font-semibold shrink-0">Privacy Masked Chat</span>
                </div>
                <div className="flex-1 p-3 sm:p-4 space-y-3 overflow-y-auto max-h-[340px] sm:max-h-[360px] bg-[#F7F7F5]">
                  {activeChat.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`max-w-[90%] sm:max-w-[80%] p-3 rounded-xl text-sm break-words ${
                        m.senderRole === 'seeker'
                          ? 'ml-auto bg-[#F26522] text-white'
                          : 'bg-white border border-[#E5E7EB] text-[#111111]'
                      }`}
                    >
                      <div className="text-[11px] opacity-75 mb-1">
                        {m.senderName} · {m.timestamp}
                      </div>
                      <div>{m.text}</div>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={handleSendChat}
                  noValidate
                  className="p-3 border-t border-[#E5E7EB] space-y-1.5"
                >
                  <div className="flex flex-col min-[380px]:flex-row items-stretch min-[380px]:items-center gap-2">
                    <input
                      value={chatInput}
                      onChange={(e) => {
                        setChatInput(e.target.value);
                        if (chatError) setChatError('');
                      }}
                      placeholder="Type a message to the owner..."
                      className={`flex-1 min-w-0 h-10 px-3 rounded-lg border text-sm ${
                        chatError ? 'border-red-500' : 'border-[#E5E7EB]'
                      }`}
                    />
                    <Button type="submit" variant="primary" size="medium" icon={<Send className="w-3.5 h-3.5" />} className="w-full min-[380px]:w-auto">
                      Send
                    </Button>
                  </div>
                  {chatError && (
                    <p className="text-xs font-medium text-red-700">{chatError}</p>
                  )}
                </form>
              </>
            ) : (
              <div className="p-10 text-center text-sm text-[#6B7280]">Select a conversation.</div>
            )}
          </div>
          </div>
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="space-y-5">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Saved Listings ({savedProperties.length})
          </h1>
          {savedProperties.length === 0 ? (
            <EmptyState
              title="No shortlisted listings yet"
              description="Save verified properties while browsing Anand to compare rents and book visits."
              action={
                <Link to="/browse">
                  <Button variant="primary">Browse Properties</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {savedProperties.map((p) => (
                <PropertyCard key={p.id} property={p} headingLevel="h2" />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'searches' && (
        <div className="space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Saved Searches</h1>
          <div className="space-y-3">
            {savedSearches.map((s) => (
              <Card key={s.id} padding="sm" className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0">
                  <div className="font-display text-base font-semibold text-[#111111]">
                    {s.label}
                  </div>
                  <div className="text-xs text-[#6B7280] mt-0.5">Saved on {s.createdAt}</div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => {
                      const path =
                        s.intent === 'pg'
                          ? '/pg'
                          : s.intent === 'room'
                          ? '/rooms'
                          : s.intent === 'buy'
                          ? '/buy'
                          : s.intent === 'rent'
                          ? '/rent'
                          : '/browse';
                      navigate(
                        `${path}${
                          s.locality !== 'All' ? `?locality=${encodeURIComponent(s.locality)}` : ''
                        }`
                      );
                    }}
                  >
                    Run Search
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteSavedSearch(s.id)}
                    aria-label="Delete saved search"
                    className="p-2 rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'visits' && (
        <div className="space-y-6">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Upcoming Property Visits</h1>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!visitPropId) {
                setVisitError('Please select a property.');
                return;
              }
              const dateErr = validateDateNotPast(visitDate, 'Visit date');
              if (dateErr) {
                setVisitError(dateErr);
                return;
              }
              if (!visitSlot) {
                setVisitError('Please select a time slot.');
                return;
              }
              setVisitError('');
              bookVisit({ propertyId: visitPropId, date: visitDate, slot: visitSlot });
            }}
            noValidate
            className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 space-y-3"
          >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 items-end">
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Book New Visit Slot
                </label>
                <select
                  value={visitPropId}
                  onChange={(e) => {
                    setVisitPropId(e.target.value);
                    if (visitError) setVisitError('');
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
                >
                  {approvedProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} — {p.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Date &amp; Slot</label>
                <div className="flex flex-col min-[420px]:flex-row gap-2">
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => {
                      setVisitDate(e.target.value);
                      if (visitError) setVisitError('');
                    }}
                    className={`w-full min-[420px]:w-1/2 h-10 px-2.5 rounded-lg border text-xs ${
                      visitError ? 'border-red-500' : 'border-[#E5E7EB]'
                    }`}
                  />
                  <select
                    value={visitSlot}
                    onChange={(e) => {
                      setVisitSlot(e.target.value);
                      if (visitError) setVisitError('');
                    }}
                    className="w-full min-[420px]:w-1/2 h-10 px-2.5 rounded-lg border border-[#E5E7EB] text-xs bg-white"
                  >
                    <option>11:00 AM – 11:30 AM</option>
                    <option>05:00 PM – 05:30 PM</option>
                    <option>06:00 PM – 06:30 PM</option>
                  </select>
                </div>
              </div>
              <Button type="submit" variant="primary" size="medium" className="w-full lg:w-auto">
                Book Visit
              </Button>
            </div>
            {visitError && (
              <p className="text-xs font-medium text-red-700">{visitError}</p>
            )}
          </form>

          <div className="space-y-3">
            {visits.map((v) => (
              <Card
                key={v.id}
                padding="sm"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono text-[#F26522] font-semibold">
                    {v.id} · {v.propertyId} · {v.locality}
                  </div>
                  <Link
                    to={`/property/${v.propertyId}`}
                    className="font-display text-base font-bold text-[#111111] hover:text-[#F26522]"
                  >
                    {v.propertyTitle}
                  </Link>
                  <div className="text-xs text-[#6B7280] mt-1 tabular-nums">
                    {v.date} · {v.slot} · Owner: {v.ownerName}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-md bg-[#FFF3EC] text-[#F26522] text-xs font-semibold">
                    {v.status}
                  </span>
                  {v.status !== 'Cancelled' && (
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => updateVisitStatus(v.id, 'Cancelled')}
                      className="text-red-700 hover:bg-red-50"
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'rm-profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const nameErr = validateRequired(rmForm.name, 'Full Name', 2);
            const instErr = validateRequired(
              rmForm.institutionOrCompany,
              'College / Workplace',
              2
            );
            const budgetErr =
              !Number.isFinite(rmForm.budgetMax) ||
              rmForm.budgetMax < 1500 ||
              rmForm.budgetMax > 50000
                ? 'Monthly budget share must be between ₹1,500 and ₹50,000.'
                : null;
            const bioErr = validateRequired(rmForm.bio, 'About & Preferences', 10);

            if (nameErr || instErr || budgetErr || bioErr) {
              setRmErrors({
                name: nameErr || undefined,
                institutionOrCompany: instErr || undefined,
                budgetMax: budgetErr || undefined,
                bio: bioErr || undefined,
              });
              return;
            }
            setRmErrors({});
            updateMyRoommateProfile({
              ...rmForm,
              name: rmForm.name.trim(),
              institutionOrCompany: rmForm.institutionOrCompany.trim(),
              bio: rmForm.bio.trim(),
            });
          }}
          noValidate
          className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 space-y-5 max-w-2xl"
        >
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">My Roommate Profile</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                value={rmForm.name}
                onChange={(e) => {
                  setRmForm({ ...rmForm, name: e.target.value });
                  if (rmErrors.name) setRmErrors((prev) => ({ ...prev, name: undefined }));
                }}
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  rmErrors.name ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {rmErrors.name && (
                <p className="mt-1 text-xs font-medium text-red-700">{rmErrors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                College / Workplace <span className="text-red-600">*</span>
              </label>
              <input
                value={rmForm.institutionOrCompany}
                onChange={(e) => {
                  setRmForm({ ...rmForm, institutionOrCompany: e.target.value });
                  if (rmErrors.institutionOrCompany) {
                    setRmErrors((prev) => ({ ...prev, institutionOrCompany: undefined }));
                  }
                }}
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  rmErrors.institutionOrCompany ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {rmErrors.institutionOrCompany && (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {rmErrors.institutionOrCompany}
                </p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Max Monthly Share (₹) <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                min={1500}
                max={50000}
                value={rmForm.budgetMax}
                onChange={(e) => {
                  setRmForm({ ...rmForm, budgetMax: Number(e.target.value) });
                  if (rmErrors.budgetMax) {
                    setRmErrors((prev) => ({ ...prev, budgetMax: undefined }));
                  }
                }}
                className={`w-full h-10 px-3 rounded-lg border text-sm tabular-nums ${
                  rmErrors.budgetMax ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {rmErrors.budgetMax && (
                <p className="mt-1 text-xs font-medium text-red-700">{rmErrors.budgetMax}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Primary Locality
              </label>
              <select
                value={rmForm.preferredLocalities[0]}
                onChange={(e) =>
                  setRmForm({
                    ...rmForm,
                    preferredLocalities: [e.target.value as AnandLocality],
                  })
                }
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                {ANAND_LOCALITIES.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B7280] mb-1">
              About &amp; Preferences <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              value={rmForm.bio}
              onChange={(e) => {
                setRmForm({ ...rmForm, bio: e.target.value });
                if (rmErrors.bio) setRmErrors((prev) => ({ ...prev, bio: undefined }));
              }}
              className={`w-full p-3 rounded-lg border text-sm ${
                rmErrors.bio ? 'border-red-500' : 'border-[#E5E7EB]'
              }`}
            />
            {rmErrors.bio && (
              <p className="mt-1 text-xs font-medium text-red-700">{rmErrors.bio}</p>
            )}
          </div>
          <Button type="submit" variant="primary">
            Save Roommate Profile
          </Button>
        </form>
      )}

      {activeTab === 'rm-matches' && (
        <div className="space-y-4">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Roommate Matches in Anand
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roommates.map((rm) => (
              <Card key={rm.id} padding="sm" className="flex flex-col justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[#111111]">
                      {rm.name}, {rm.age}
                    </h2>
                    <VerificationBadge level={rm.verificationLevel} />
                  </div>
                  <p className="text-xs text-[#F26522] font-medium mt-1">
                    {rm.occupation} · {rm.institutionOrCompany}
                  </p>
                  <p className="text-sm text-[#6B7280] mt-2">{rm.bio}</p>
                  <div className="mt-2 text-xs text-[#111111] tabular-nums">
                    {rm.preferredLocalities.join(', ')} · Budget ≤ {formatINR(rm.budgetMax, 'month')}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E5E7EB]">
                  <span className="text-xs font-semibold text-[#F26522] tabular-nums">
                    {rm.matchScore}% Match
                  </span>
                  <Button
                    variant={rm.connected ? 'outline' : 'primary'}
                    size="small"
                    onClick={() => toggleRoommateConnect(rm.id)}
                  >
                    {rm.connected ? 'Request Sent' : 'Connect'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">My Property Reviews</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const commentErr = validateRequired(revComment, 'Review comment', 10);
              if (commentErr) {
                setRevError(commentErr);
                return;
              }
              setRevError('');
              addReview({
                propertyId: revPropId,
                rating: revRating,
                comment: revComment.trim(),
              });
              setRevComment('');
            }}
            noValidate
            className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 space-y-4 max-w-2xl"
          >
            <h2 className="font-display text-base font-bold">Write a Resident Review</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={revPropId}
                onChange={(e) => setRevPropId(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                {approvedProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.title}
                  </option>
                ))}
              </select>
              <select
                value={revRating}
                onChange={(e) => setRevRating(Number(e.target.value))}
                className="h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Good</option>
                <option value={3}>3 Stars — Average</option>
              </select>
            </div>
            <div>
              <textarea
                rows={3}
                value={revComment}
                onChange={(e) => {
                  setRevComment(e.target.value);
                  if (revError) setRevError('');
                }}
                placeholder="Share your honest experience with owner transparency, water supply, and locality (min 10 characters)..."
                className={`w-full p-3 rounded-lg border text-sm ${
                  revError ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {revError && (
                <p className="mt-1 text-xs font-medium text-red-700">{revError}</p>
              )}
            </div>
            <Button type="submit" variant="primary" size="small">
              Publish Review
            </Button>
          </form>

          <div className="space-y-3">
            {reviews.map((r) => (
              <Card key={r.id} padding="sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-[#111111]">
                    {r.propertyTitle}
                  </span>
                  <span className="text-xs font-semibold text-[#F26522] shrink-0">{r.rating} / 5</span>
                </div>
                <p className="mt-1 text-sm text-[#6B7280]">{r.comment}</p>
                <div className="mt-1 text-xs text-[#6B7280]/75">
                  By {r.authorName} · {r.createdAt}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Notifications</h1>
            <button
              type="button"
              onClick={() => markAllNotificationsRead('seeker')}
              className="text-xs font-semibold text-[#F26522] hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div className="space-y-2.5">
            {seekerNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`cursor-pointer p-3.5 sm:p-4 rounded-xl border transition-colors ${
                  n.read
                    ? 'bg-white border-[#E5E7EB]'
                    : 'bg-[#FFF3EC] border-[#FBD5BF]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
                  <span className="font-display text-sm font-bold text-[#111111]">{n.title}</span>
                  <span className="text-xs text-[#6B7280]">{n.time}</span>
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="space-y-6">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Support Tickets</h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const subErr = validateRequired(tktSubject, 'Subject', 5);
              const descErr = validateRequired(tktDesc, 'Description', 10);
              if (subErr || descErr) {
                setTktErrors({
                  subject: subErr || undefined,
                  description: descErr || undefined,
                });
                return;
              }
              setTktErrors({});
              createSupportTicket({
                category: tktCategory,
                subject: tktSubject.trim(),
                description: tktDesc.trim(),
              });
              setTktSubject('');
              setTktDesc('');
            }}
            noValidate
            className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 space-y-4 max-w-2xl"
          >
            <h2 className="font-display text-base font-bold">Raise a Support Request</h2>
            <select
              value={tktCategory}
              onChange={(e) => setTktCategory(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
            >
              <option>Rent Agreement Guidance</option>
              <option>Report Suspected Broker</option>
              <option>Visit Reschedule Help</option>
            </select>
            <div>
              <input
                value={tktSubject}
                onChange={(e) => {
                  setTktSubject(e.target.value);
                  if (tktErrors.subject) setTktErrors((prev) => ({ ...prev, subject: undefined }));
                }}
                placeholder="Subject (min 5 characters)"
                className={`w-full h-10 px-3 rounded-lg border text-sm ${
                  tktErrors.subject ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {tktErrors.subject && (
                <p className="mt-1 text-xs font-medium text-red-700">{tktErrors.subject}</p>
              )}
            </div>
            <div>
              <textarea
                rows={3}
                value={tktDesc}
                onChange={(e) => {
                  setTktDesc(e.target.value);
                  if (tktErrors.description) {
                    setTktErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                placeholder="Describe your question (min 10 characters)..."
                className={`w-full p-3 rounded-lg border text-sm ${
                  tktErrors.description ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {tktErrors.description && (
                <p className="mt-1 text-xs font-medium text-red-700">{tktErrors.description}</p>
              )}
            </div>
            <Button type="submit" variant="primary" size="small">
              Submit Ticket
            </Button>
          </form>

          <div className="space-y-3">
            {tickets.map((t) => (
              <Card key={t.id} padding="sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#F26522]">
                    {t.id} · {t.category}
                  </span>
                  <span className="text-xs font-semibold text-[#111111]">{t.status}</span>
                </div>
                <div className="mt-1 font-display text-base font-bold text-[#111111]">
                  {t.subject}
                </div>
                <p className="mt-1 text-sm text-[#6B7280]">{t.description}</p>
                {t.adminReply && (
                  <div className="mt-3 p-3 rounded-lg bg-[#FFF3EC] text-xs text-[#111111]">
                    Admin Reply: {t.adminReply}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <Card padding="md" className="max-w-2xl space-y-5">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">Seeker Account Settings</h1>
          <label className="flex items-center justify-between gap-4 py-3 border-b border-[#E5E7EB] cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#111111]">
                Privacy-First Masked Mobile Number
              </div>
              <div className="text-xs text-[#6B7280]">
                Hide your real phone number from owners until you confirm a visit slot.
              </div>
            </div>
            <input
              type="checkbox"
              checked={maskPhone}
              onChange={(e) => setMaskPhone(e.target.checked)}
              className="w-4 h-4 accent-[#F26522]"
            />
          </label>
          <label className="flex items-center justify-between gap-4 py-3 border-b border-[#E5E7EB] cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-[#111111]">
                Instant Property Listing Alerts
              </div>
              <div className="text-xs text-[#6B7280]">
                Notify when new verified properties match your saved searches.
              </div>
            </div>
            <input
              type="checkbox"
              checked={emailAlerts}
              onChange={(e) => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 accent-[#F26522]"
            />
          </label>
          <Button
            variant="primary"
            onClick={() => pushToast('Seeker privacy settings saved')}
          >
            Save Preferences
          </Button>
        </Card>
      )}
    </DashboardLayout>
  );
};
