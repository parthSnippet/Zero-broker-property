import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Edit3, Eye, PlusCircle, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { propertyService } from '../../services/propertyService';
import { formatINR } from '../../utils/formatters';
import { ApprovalStatusTag, VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Table } from '../../components/common/Table';
import { buildOwnerNavItems } from './ownerNav';
import { Property } from '../../types/marketplace';

export const MyProperties: React.FC = () => {
  const { user } = useAuth();
  const { properties, deleteProperty, enquiries, visits } = useMarketplace();
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);

  const ownerId = user?.id || 'OWN-201';
  const ownerListings = propertyService.getOwnerProperties(properties, ownerId);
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

  return (
    <DashboardLayout
      portalTitle="Property Owner Portal"
      userName={user?.name || 'Rameshbhai Patel'}
      userSubtitle={`${ownerId} · ${user?.verificationLevel || 'L2'} Owner Verified · ${user?.locality || 'Vallabh Vidyanagar'}`}
      navItems={navItems}
      activeTab="listings"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/owner/add">
          <Button variant="primary" size="small" icon={<PlusCircle className="w-3.5 h-3.5" />}>
            Add Property
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              My Properties ({ownerListings.length})
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Manage your zero-brokerage listings, verification levels, and moderation feedback.
            </p>
          </div>
          <Link to="/owner/add">
            <Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>
              Create New Listing
            </Button>
          </Link>
        </div>

        <Table
          data={ownerListings}
          rowKey={(p) => p.id}
          emptyTitle="No properties listed yet"
          emptyDescription="Publish your flat, house, single room, or PG with zero brokerage."
          emptyAction={
            <Link to="/owner/add">
              <Button variant="primary" icon={<Building2 className="w-4 h-4" />}>
                Add Your First Property
              </Button>
            </Link>
          }
          columns={[
            {
              key: 'property',
              header: 'Property',
              render: (p) => (
                <div className="flex items-center gap-3 min-w-[190px] sm:min-w-[220px]">
                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="w-16 h-12 rounded-lg object-cover bg-[#F7F7F5] shrink-0"
                  />
                  <div>
                    <div className="text-xs font-mono font-semibold text-[#F26522]">{p.id}</div>
                    <div className="font-display text-sm font-bold text-[#111111]">{p.title}</div>
                    <div className="text-xs text-[#6B7280]">
                      {p.propertyType} · {p.locality}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'price',
              header: 'Price / Rent',
              render: (p) => (
                <span className="font-semibold text-[#111111] tabular-nums whitespace-nowrap">
                  {formatINR(p.price, p.priceUnit)}
                </span>
              ),
            },
            {
              key: 'verification',
              header: 'Verification',
              render: (p) => <VerificationBadge level={p.verificationLevel} />,
            },
            {
              key: 'approval',
              header: 'Approval Status',
              render: (p) => <ApprovalStatusTag status={p.approvalStatus} />,
            },
          ]}
          actions={(p) => (
            <>
              <Link to={`/owner/edit/${p.id}`}>
                <Button variant="outline" size="small" icon={<Edit3 className="w-3.5 h-3.5" />}>
                  Edit
                </Button>
              </Link>
              {p.approvalStatus === 'Approved' && (
                <Link to={p.intent === 'pg' ? `/pg/${p.id}` : `/property/${p.id}`}>
                  <Button variant="ghost" size="small" icon={<Eye className="w-3.5 h-3.5" />}>
                    Live
                  </Button>
                </Link>
              )}
              <Button
                variant="ghost"
                size="small"
                onClick={() => setDeleteTarget(p)}
                aria-label="Delete listing"
                className="text-red-700 hover:bg-red-50"
                icon={<Trash2 className="w-3.5 h-3.5" />}
              >
                Delete
              </Button>
            </>
          )}
        />
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.id}?`}
        description={`Are you sure you want to remove "${deleteTarget?.title}"? This updates your Owner Portal and public search immediately.`}
        confirmLabel="Delete Property"
        tone="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteProperty(deleteTarget.id);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};
