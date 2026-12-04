import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { formatINR } from '../../utils/formatters';
import { validateRequired } from '../../utils/validators';
import { ApprovalStatusTag, VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { buildAdminNavItems } from './adminNav';
import { ApprovalStatus, VerificationLevel } from '../../types/marketplace';

export const ManageProperties: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    moderateProperty,
    dispatchFieldVisit,
    enquiries,
    users,
    reportsAppeals,
    tickets,
    docReviews,
    videoReviews,
  } = useMarketplace();

  const [modModal, setModModal] = useState<{
    open: boolean;
    propertyId: string;
    targetStatus: ApprovalStatus;
    targetLevel?: VerificationLevel;
    note: string;
  }>({ open: false, propertyId: '', targetStatus: 'Approved', note: '' });
  const [modError, setModError] = useState('');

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
      activeTab="moderation"
      onSelectTab={() => {}}
    >
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Listing Moderation Queue ({properties.length})
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Approving or rejecting a listing updates the Owner Dashboard and Public Marketplace immediately.
          </p>
        </div>

        <div className="space-y-3">
          {properties.map((p) => (
            <Card
              key={p.id}
              padding="sm"
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 min-w-0">
                <img
                  src={p.images[0]}
                  alt={p.title}
                  className="w-full sm:w-24 h-40 sm:h-20 rounded-lg object-cover shrink-0 bg-[#F7F7F5] border border-[#E5E7EB]"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#6B7280]">
                    <span className="font-mono font-semibold text-[#F26522]">{p.id}</span>
                    <span>·</span>
                    <span>
                      {p.ownerName} ({p.ownerId})
                    </span>
                    <span>·</span>
                    <span>{p.locality}</span>
                  </div>
                  <div className="font-display text-base font-bold text-[#111111] mt-0.5">
                    {p.title}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#111111] tabular-nums">
                      {formatINR(p.price, p.priceUnit)}
                    </span>
                    <VerificationBadge level={p.verificationLevel} />
                    <ApprovalStatusTag status={p.approvalStatus} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() =>
                    setModModal({
                      open: true,
                      propertyId: p.id,
                      targetStatus: 'Approved',
                      targetLevel: p.verificationLevel === 'L4' ? 'L4' : 'L3',
                      note: 'Approved by ZERO BROKER PROPERTY moderation team.',
                    })
                  }
                >
                  Approve &amp; Verify (L3)
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() =>
                    setModModal({
                      open: true,
                      propertyId: p.id,
                      targetStatus: 'Needs Changes',
                      note: 'Please add clearer kitchen & entrance photos.',
                    })
                  }
                  className="border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                >
                  Request Changes
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() =>
                    setModModal({
                      open: true,
                      propertyId: p.id,
                      targetStatus: 'Rejected',
                      note: 'Does not meet No-Broker verification standards.',
                    })
                  }
                  className="border-red-200 bg-red-50 text-red-800 hover:bg-red-100"
                >
                  Reject
                </Button>
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => dispatchFieldVisit(p.id)}
                >
                  Assign Field Visit
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={modModal.open}
        title={`Confirm ${modModal.targetStatus} — ${modModal.propertyId}`}
        description="This action updates the listing approval status across the Owner Dashboard and Public Marketplace."
        confirmLabel={`Confirm ${modModal.targetStatus}`}
        tone={modModal.targetStatus === 'Rejected' ? 'danger' : 'primary'}
        onConfirm={() => {
          const noteErr = validateRequired(modModal.note, 'Moderation Note', 5);
          if (noteErr) {
            setModError(noteErr);
            return;
          }
          setModError('');
          moderateProperty(
            modModal.propertyId,
            modModal.targetStatus,
            modModal.note.trim(),
            modModal.targetLevel
          );
          setModModal({ ...modModal, open: false });
        }}
        onCancel={() => {
          setModError('');
          setModModal({ ...modModal, open: false });
        }}
      >
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">
            Moderation Note (visible to Owner) <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={2}
            value={modModal.note}
            onChange={(e) => {
              setModModal({ ...modModal, note: e.target.value });
              if (modError) setModError('');
            }}
            className={`w-full p-2.5 rounded-lg border text-sm text-[#111111] focus:outline-none focus:border-[#F26522] ${
              modError ? 'border-red-500' : 'border-[#E5E7EB]'
            }`}
          />
          {modError && (
            <p className="mt-1 text-xs font-medium text-red-700">{modError}</p>
          )}
        </div>
      </ConfirmDialog>
    </DashboardLayout>
  );
};
