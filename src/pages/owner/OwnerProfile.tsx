import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, PlusCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { validateRequired } from '../../utils/validators';
import { VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { buildOwnerNavItems } from './ownerNav';

export const OwnerProfile: React.FC = () => {
  const { user } = useAuth();
  const { properties, enquiries, visits, pushToast } = useMarketplace();
  const [ownerName, setOwnerName] = useState(user?.name || 'Rameshbhai Patel');
  const [locality, setLocality] = useState<string>(user?.locality || 'Vallabh Vidyanagar');
  const [errors, setErrors] = useState<{ ownerName?: string; locality?: string }>({});

  const ownerId = user?.id || 'OWN-201';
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
      activeTab="settings"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/owner/add">
          <Button variant="primary" size="small" icon={<PlusCircle className="w-3.5 h-3.5" />}>
            Add Property
          </Button>
        </Link>
      }
    >
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111111]">
            Owner Verification &amp; Profile
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Verified owners build faster seeker trust and get priority listing approvals.
          </p>
        </div>

        <Card padding="md" background="tint" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0" />
            <div className="text-xs text-[#111111]">
              <strong>{user?.verificationLevel || 'L2'} Owner Verified</strong> — MGVCL Electricity Bill &amp; Aadhaar Masked ID matched for {ownerName}.
            </div>
          </div>
          <VerificationBadge level={user?.verificationLevel || 'L2'} showFull />
        </Card>

        <Card padding="md">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              const nameErr = validateRequired(ownerName, 'Owner Full Name', 2);
              const locErr = validateRequired(locality, 'Primary Anand Locality', 2);
              if (nameErr || locErr) {
                setErrors({
                  ownerName: nameErr || undefined,
                  locality: locErr || undefined,
                });
                return;
              }
              setErrors({});
              pushToast('Owner profile preferences updated');
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Owner Full Name"
                value={ownerName}
                error={errors.ownerName}
                onChange={(e) => {
                  setOwnerName(e.target.value);
                  if (errors.ownerName) setErrors((prev) => ({ ...prev, ownerName: undefined }));
                }}
              />
              <Input
                label="Primary Anand Locality"
                value={locality}
                error={errors.locality}
                onChange={(e) => {
                  setLocality(e.target.value);
                  if (errors.locality) setErrors((prev) => ({ ...prev, locality: undefined }));
                }}
              />
              <Input
                label="Account Email"
                disabled
                value={user ? user.email || 'Not provided' : 'owner@zerobroker.demo'}
              />
              <Input
                label="Masked Mobile"
                disabled
                value={user?.phone || '+91 98250 ••418'}
              />
            </div>
            <Button type="submit" variant="primary">
              Save Profile
            </Button>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
