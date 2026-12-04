import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, Send } from 'lucide-react';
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
import { buildSeekerNavItems } from './seekerNav';

export const MyEnquiries: React.FC = () => {
  const { user } = useAuth();
  const {
    enquiries,
    sendChatMessage,
    savedPropertyIds,
    visits,
    roommates,
    notifications,
  } = useMarketplace();

  const seekerEnquiries = enquiryService.getEnquiriesForSeeker(enquiries, user?.id);
  const [selectedChatId, setSelectedChatId] = useState<string>(seekerEnquiries[0]?.id || '');
  const [chatInput, setChatInput] = useState('');
  const [chatError, setChatError] = useState('');

  const activeChat =
    seekerEnquiries.find((e) => e.id === selectedChatId) || seekerEnquiries[0];

  const unreadCount = notifications.filter(
    (n) => (n.targetRole === 'seeker' || n.targetRole === 'all') && !n.read
  ).length;

  const stats = dashboardService.getSeekerStats({
    enquiries: seekerEnquiries,
    savedIds: savedPropertyIds,
    visits,
    roommates,
  });

  const navItems = buildSeekerNavItems(
    {
      enquiriesCount: stats.activeEnquiries,
      savedCount: stats.savedCount,
      visitsCount: stats.upcomingVisits,
      unreadNotifications: unreadCount,
    },
    true
  );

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
      activeTab="requests"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/browse">
          <Button variant="primary" size="small" icon={<Search className="w-3.5 h-3.5" />}>
            Browse Homes
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              My Enquiries &amp; Direct Chats ({seekerEnquiries.length})
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Communicate directly with property owners with privacy-masked phone protection.
            </p>
          </div>
          <Link to="/browse">
            <Button variant="outline" size="small">
              Explore More Properties
            </Button>
          </Link>
        </div>

        {seekerEnquiries.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-6 h-6" />}
            title="No enquiries sent yet"
            description="Open any verified listing in Anand to send a zero-brokerage enquiry directly to the owner."
            action={
              <Link to="/browse">
                <Button variant="primary">Explore Listings</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-5 space-y-3">
              {seekerEnquiries.map((enq) => {
                const isSelected = activeChat?.id === enq.id;
                return (
                  <Card
                    key={enq.id}
                    padding="sm"
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'border-[#F26522] bg-[#FFF3EC]/40' : 'hover:border-[#F26522]'
                    }`}
                  >
                    <div onClick={() => setSelectedChatId(enq.id)}>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
                        <span className="font-mono font-semibold text-[#F26522]">{enq.id}</span>
                        <Badge variant="orange" size="sm">
                          {enq.status}
                        </Badge>
                      </div>
                      <Link
                        to={`/property/${enq.propertyId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1.5 block font-display text-sm font-bold text-[#111111] hover:text-[#F26522]"
                      >
                        {enq.propertyTitle}
                      </Link>
                      <p className="mt-1 text-xs text-[#6B7280] line-clamp-2">{enq.message}</p>
                      <div className="mt-2 text-[11px] text-[#6B7280]">
                        Owner: {enq.ownerName} · Move-in: {enq.moveInDate}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl overflow-hidden flex flex-col min-h-[420px] sm:min-h-[460px]">
              {activeChat ? (
                <>
                  <div className="p-3.5 sm:p-4 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[#111111]">
                        {activeChat.ownerName} · {activeChat.propertyId}
                      </div>
                      <div className="text-xs text-[#6B7280]">{activeChat.propertyTitle}</div>
                    </div>
                    <Badge variant="orange" size="sm">
                      Privacy Masked Chat
                    </Badge>
                  </div>
                  <div className="flex-1 p-3 sm:p-4 space-y-3 overflow-y-auto max-h-[320px] bg-[#F7F7F5]">
                    {activeChat.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`max-w-[90%] sm:max-w-[82%] p-3 rounded-xl text-sm break-words ${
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
                        placeholder="Reply to owner..."
                        className={`flex-1 min-w-0 h-10 px-3 rounded-lg border text-sm ${
                          chatError ? 'border-red-500' : 'border-[#E5E7EB]'
                        }`}
                      />
                      <Button type="submit" variant="primary" icon={<Send className="w-3.5 h-3.5" />} className="w-full min-[380px]:w-auto">
                        Send
                      </Button>
                    </div>
                    {chatError && (
                      <p className="text-xs font-medium text-red-700">{chatError}</p>
                    )}
                  </form>
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
