import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { ANAND_LOCALITIES } from '../../mock';
import { validateRequired } from '../../utils/validators';
import { VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { buildSeekerNavItems } from './seekerNav';
import { AnandLocality } from '../../types/marketplace';

export const SeekerProfile: React.FC = () => {
  const { user } = useAuth();
  const {
    myRoommateProfile,
    updateMyRoommateProfile,
    enquiries,
    savedPropertyIds,
    visits,
    roommates,
    notifications,
    pushToast,
  } = useMarketplace();

  const [rmForm, setRmForm] = useState(myRoommateProfile);
  const [maskPhone, setMaskPhone] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [rmErrors, setRmErrors] = useState<{
    name?: string;
    institutionOrCompany?: string;
    budgetMax?: string;
    bio?: string;
  }>({});

  const unreadCount = notifications.filter(
    (n) => (n.targetRole === 'seeker' || n.targetRole === 'all') && !n.read
  ).length;

  const stats = dashboardService.getSeekerStats({
    enquiries,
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

  return (
    <DashboardLayout
      portalTitle="Property Seeker Portal"
      userName={user?.name || 'Aarav Joshi'}
      userSubtitle={`${user?.phone || '+91 97240 00112'} · ${user?.verificationLevel || 'L1'} Verified Seeker`}
      navItems={navItems}
      activeTab="rm-profile"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/browse">
          <Button variant="primary" size="small" icon={<Search className="w-3.5 h-3.5" />}>
            Browse Homes
          </Button>
        </Link>
      }
    >
      <div className="space-y-6 max-w-3xl">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111111]">
            Seeker &amp; Roommate Profile
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Manage your verified seeker identity, roommate matching profile, and privacy controls.
          </p>
        </div>

        <Card padding="md" background="tint" className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0" />
            <div>
              <div className="font-display text-sm font-bold text-[#111111]">
                {user?.name || 'Aarav Joshi'}
                {user?.email ? ` · ${user.email}` : ''}
              </div>
              <div className="text-xs text-[#6B7280]">
                {user?.locality || 'Vallabh Vidyanagar'} · Mobile {user?.phone}
              </div>
            </div>
          </div>
          <VerificationBadge level={user?.verificationLevel || 'L1'} showFull />
        </Card>

        <Card padding="md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const nameErr = validateRequired(rmForm.name, 'Display Name', 2);
              const instErr = validateRequired(
                rmForm.institutionOrCompany,
                'College / Workplace',
                2
              );
              const budgetErr =
                !Number.isFinite(rmForm.budgetMax) ||
                rmForm.budgetMax < 1500 ||
                rmForm.budgetMax > 50000
                  ? 'Monthly share must be between ₹1,500 and ₹50,000.'
                  : null;
              const bioErr = validateRequired(
                rmForm.bio,
                'About & Lifestyle Preferences',
                10
              );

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
            className="space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-[#111111]">Roommate Matching Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Display Name"
                value={rmForm.name}
                error={rmErrors.name}
                onChange={(e) => {
                  setRmForm({ ...rmForm, name: e.target.value });
                  if (rmErrors.name) setRmErrors((prev) => ({ ...prev, name: undefined }));
                }}
              />
              <Input
                label="College / Workplace"
                value={rmForm.institutionOrCompany}
                error={rmErrors.institutionOrCompany}
                onChange={(e) => {
                  setRmForm({ ...rmForm, institutionOrCompany: e.target.value });
                  if (rmErrors.institutionOrCompany) {
                    setRmErrors((prev) => ({ ...prev, institutionOrCompany: undefined }));
                  }
                }}
              />
              <Input
                label="Max Monthly Share (₹)"
                type="number"
                min={1500}
                max={50000}
                value={String(rmForm.budgetMax)}
                error={rmErrors.budgetMax}
                onChange={(e) => {
                  setRmForm({ ...rmForm, budgetMax: Number(e.target.value) });
                  if (rmErrors.budgetMax) {
                    setRmErrors((prev) => ({ ...prev, budgetMax: undefined }));
                  }
                }}
              />
              <Select
                label="Preferred Locality"
                value={rmForm.preferredLocalities[0]}
                onChange={(e) =>
                  setRmForm({
                    ...rmForm,
                    preferredLocalities: [e.target.value as AnandLocality],
                  })
                }
                options={ANAND_LOCALITIES.map((loc) => ({ label: loc, value: loc }))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                About &amp; Lifestyle Preferences
              </label>
              <textarea
                rows={3}
                value={rmForm.bio}
                onChange={(e) => {
                  setRmForm({ ...rmForm, bio: e.target.value });
                  if (rmErrors.bio) setRmErrors((prev) => ({ ...prev, bio: undefined }));
                }}
                className={`w-full p-3 rounded-lg border text-sm focus:outline-none focus:border-[#F26522] ${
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
        </Card>

        <Card padding="md" className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#111111]">Privacy &amp; Alert Controls</h2>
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
          <Button variant="outline" onClick={() => pushToast('Seeker privacy settings saved')}>
            Save Preferences
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
};
