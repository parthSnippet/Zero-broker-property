import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { userService } from '../../services/userService';
import { validateRequired } from '../../utils/validators';
import { Badge, VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Select } from '../../components/common/Select';
import { Table } from '../../components/common/Table';
import { buildAdminNavItems } from './adminNav';
import { UserAccount } from '../../types/marketplace';

export const ManageUsers: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    enquiries,
    users,
    updateUserStatus,
    reportsAppeals,
    tickets,
    docReviews,
    videoReviews,
  } = useMarketplace();

  const [section, setSection] = useState<'all' | 'user360' | 'risk' | 'blocklist'>('all');
  const [selectedUserId, setSelectedUserId] = useState<string>(users[0]?.id || 'OWN-201');
  const [userModal, setUserModal] = useState<{
    open: boolean;
    userId: string;
    userName: string;
    targetStatus: UserAccount['status'];
    note: string;
  }>({ open: false, userId: '', userName: '', targetStatus: 'Blocked', note: '' });
  const [userModalError, setUserModalError] = useState('');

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

  const user360Target = userService.getUserById(users, selectedUserId) || users[0];
  const riskUsers = userService.getRiskUsers(users);
  const blockedUsers = userService.getBlockedUsers(users);

  return (
    <DashboardLayout
      portalTitle="Admin & Moderation Console"
      userName={user?.name || 'Priya Nair'}
      userSubtitle={`${user?.id || 'ADM-001'} · Trust & Operations Lead · Anand`}
      navItems={navItems}
      activeTab="users"
      onSelectTab={() => {}}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              User Management &amp; Risk Controls
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Inspect user verification tiers, monitor suspected broker flags, and manage the blocklist.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white border border-[#E5E7EB] p-1 rounded-lg max-w-full">
            {[
              { id: 'all', label: `All Users (${users.length})` },
              { id: 'user360', label: 'User 360' },
              { id: 'risk', label: `Risk Queue (${riskUsers.length})` },
              { id: 'blocklist', label: `Blocklist (${blockedUsers.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id as typeof section)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  section === tab.id
                    ? 'bg-[#F26522] text-white'
                    : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {section === 'all' && (
          <Table
            data={users}
            rowKey={(u) => u.id}
            columns={[
              {
                key: 'user',
                header: 'User',
                render: (u) => (
                  <div>
                    <div className="font-semibold text-[#111111]">{u.name}</div>
                    <div className="text-xs font-mono text-[#6B7280]">
                      {u.id} · {u.phone}
                    </div>
                  </div>
                ),
              },
              {
                key: 'role',
                header: 'Role',
                render: (u) => <span className="capitalize text-xs text-[#111111]">{u.role}</span>,
              },
              {
                key: 'tier',
                header: 'Tier',
                render: (u) => <VerificationBadge level={u.verificationLevel} />,
              },
              {
                key: 'status',
                header: 'Status',
                render: (u) => (
                  <Badge
                    variant={
                      u.status === 'Active'
                        ? 'success'
                        : u.status === 'Flagged'
                        ? 'warning'
                        : 'danger'
                    }
                    size="sm"
                  >
                    {u.status}
                  </Badge>
                ),
              },
            ]}
            actions={(u) => (
              <>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => {
                    setSelectedUserId(u.id);
                    setSection('user360');
                  }}
                >
                  User 360
                </Button>
                {u.status !== 'Flagged' && u.status !== 'Blocked' && (
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={() =>
                      setUserModal({
                        open: true,
                        userId: u.id,
                        userName: u.name,
                        targetStatus: 'Flagged',
                        note: 'Flagged for manual broker screening.',
                      })
                    }
                    className="bg-amber-50 text-amber-800 hover:bg-amber-100"
                  >
                    Flag
                  </Button>
                )}
                {u.status !== 'Blocked' ? (
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={() =>
                      setUserModal({
                        open: true,
                        userId: u.id,
                        userName: u.name,
                        targetStatus: 'Blocked',
                        note: 'Blocked for violating No-Broker Policy.',
                      })
                    }
                    className="bg-red-50 text-red-800 hover:bg-red-100"
                  >
                    Block
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() =>
                      setUserModal({
                        open: true,
                        userId: u.id,
                        userName: u.name,
                        targetStatus: 'Active',
                        note: 'Unblocked after appeal verification.',
                      })
                    }
                    className="bg-[#FFF3EC] border-[#FBD5BF] text-[#C2410C]"
                  >
                    Unblock
                  </Button>
                )}
              </>
            )}
          />
        )}

        {section === 'user360' && user360Target && (
          <div className="space-y-4">
            <div className="max-w-sm">
              <Select
                label="Select Account"
                value={user360Target.id}
                onChange={(e) => setSelectedUserId(e.target.value)}
                options={users.map((u) => ({
                  label: `${u.id} — ${u.name} (${u.status})`,
                  value: u.id,
                }))}
              />
            </div>
            <Card padding="md" className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-xs text-[#6B7280]">Account Identity</div>
                <div className="font-display text-lg font-bold text-[#111111] mt-1">
                  {user360Target.name}
                </div>
                <div className="text-xs font-mono font-semibold text-[#F26522] mt-1">
                  {user360Target.phone}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Locality &amp; Tier</div>
                <div className="font-semibold text-sm text-[#111111] mt-1">
                  {user360Target.locality}, Anand
                </div>
                <div className="mt-2">
                  <VerificationBadge level={user360Target.verificationLevel} showFull />
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Activity &amp; Risk</div>
                <div className="text-sm text-[#111111] mt-1 tabular-nums">
                  Listings: {user360Target.listingsCount} · Enquiries: {user360Target.enquiriesCount}
                </div>
                <div className="text-xs text-[#6B7280] mt-1">
                  Status: <strong className="text-[#111111]">{user360Target.status}</strong>
                </div>
              </div>
            </Card>
          </div>
        )}

        {section === 'risk' && (
          <div className="space-y-3">
            {riskUsers.map((u) => (
              <Card
                key={u.id}
                padding="sm"
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-mono font-semibold text-red-700">
                    {u.id} · {u.status}
                  </div>
                  <div className="font-display text-base font-bold text-[#111111]">{u.name}</div>
                  <p className="text-xs text-[#6B7280] mt-1">
                    {u.riskNote || 'Flagged by anti-brokerage heuristics.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => updateUserStatus(u.id, 'Active', 'Cleared by Risk team.')}
                  >
                    Clear &amp; Activate
                  </Button>
                  {u.status !== 'Blocked' && (
                    <Button
                      variant="danger"
                      size="small"
                      onClick={() => updateUserStatus(u.id, 'Blocked')}
                    >
                      Move to Blocklist
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {section === 'blocklist' && (
          <div className="space-y-3">
            {blockedUsers.map((u) => (
              <Card
                key={u.id}
                padding="sm"
                className="flex flex-wrap items-center justify-between gap-3 sm:gap-4"
              >
                <div className="min-w-0">
                  <div className="font-mono text-sm font-bold text-red-700">{u.phone}</div>
                  <div className="text-sm font-semibold text-[#111111]">{u.name}</div>
                  <div className="text-xs text-[#6B7280]">{u.riskNote}</div>
                </div>
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => updateUserStatus(u.id, 'Active', 'Unblocked from Blocklist.')}
                >
                  Unblock Number
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={userModal.open}
        title={`Update User ${userModal.userName} → ${userModal.targetStatus}`}
        description="Confirm account status update. Blocked users cannot log in or submit listings."
        confirmLabel={`Set ${userModal.targetStatus}`}
        tone={userModal.targetStatus === 'Blocked' ? 'danger' : 'primary'}
        onConfirm={() => {
          const noteErr = validateRequired(userModal.note, 'Status reason note', 5);
          if (noteErr) {
            setUserModalError(noteErr);
            return;
          }
          setUserModalError('');
          updateUserStatus(userModal.userId, userModal.targetStatus, userModal.note.trim());
          setUserModal({ ...userModal, open: false });
        }}
        onCancel={() => {
          setUserModalError('');
          setUserModal({ ...userModal, open: false });
        }}
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">
            Audit Reason Note <span className="text-red-600">*</span>
          </label>
          <input
            value={userModal.note}
            onChange={(e) => {
              setUserModal({ ...userModal, note: e.target.value });
              if (userModalError) setUserModalError('');
            }}
            className={`w-full h-10 px-3 rounded-lg border text-sm text-[#111111] focus:outline-none focus:border-[#F26522] ${
              userModalError ? 'border-red-500' : 'border-[#E5E7EB]'
            }`}
          />
          {userModalError && (
            <p className="mt-1 text-xs font-medium text-red-700">{userModalError}</p>
          )}
        </div>
      </ConfirmDialog>
    </DashboardLayout>
  );
};
