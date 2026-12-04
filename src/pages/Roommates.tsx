import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, GraduationCap, MapPin, UserPlus, Users } from 'lucide-react';
import { ANAND_LOCALITIES } from '../mock';
import { formatINR } from '../utils/formatters';
import { useMarketplace } from '../context/MarketplaceContext';
import { useAuth } from '../hooks/useAuth';
import { VerificationBadge } from '../components/common/Badge';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeading } from '../components/common/PageHeading';
import { Select } from '../components/common/Select';
import { AnandLocality } from '../types/marketplace';

export const Roommates: React.FC = () => {
  const { roommates, toggleRoommateConnect } = useMarketplace();
  const { isAuthenticated, user } = useAuth();

  const [locality, setLocality] = useState<AnandLocality | 'All'>('All');
  const [gender, setGender] = useState<'All' | 'Male' | 'Female'>('All');
  const [maxBudget, setMaxBudget] = useState<number>(10000);
  const [hasRoomOnly, setHasRoomOnly] = useState(false);

  const filtered = useMemo(() => {
    return roommates.filter((r) => {
      if (locality !== 'All' && !r.preferredLocalities.includes(locality)) return false;
      if (gender !== 'All' && r.gender !== gender) return false;
      if (r.budgetMax > maxBudget) return false;
      if (hasRoomOnly && !r.hasRoomAlready) return false;
      return true;
    });
  }, [roommates, locality, gender, maxBudget, hasRoomOnly]);

  const profileTarget =
    isAuthenticated && user?.role === 'seeker'
      ? '/seeker/profile'
      : '/login?next=/seeker/profile&intent=seeker';

  return (
    <div className="zbp-container py-5 sm:py-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Roommates' }]} />
      <PageHeading
        eyebrow="Student & Young Professional Community · Anand"
        title="Find Your Ideal Roommate"
        subtitle="Connect with SPU, BVM, Karamsad Medical students and working professionals with matching habits and budget."
        size="lg"
        bordered
        action={
          <Link to={profileTarget}>
            <Button variant="primary" icon={<UserPlus className="w-4 h-4" />}>
              {isAuthenticated && user?.role === 'seeker'
                ? 'Edit My Roommate Profile'
                : 'Sign In to Create Roommate Profile'}
            </Button>
          </Link>
        }
      />

      <Card padding="sm" className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <Select
          label="Preferred Locality"
          value={locality}
          onChange={(e) => setLocality(e.target.value as AnandLocality | 'All')}
          options={[
            { label: 'All Anand Localities', value: 'All' },
            ...ANAND_LOCALITIES.map((loc) => ({ label: loc, value: loc })),
          ]}
        />

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">Gender</label>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#F7F7F5]">
            {(['All', 'Male', 'Female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  gender === g ? 'bg-white text-[#F26522] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1 tabular-nums">
            Max Monthly Share: {formatINR(maxBudget)}
          </label>
          <input
            type="range"
            min={3500}
            max={12000}
            step={500}
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            className="w-full accent-[#F26522]"
          />
        </div>

        <label className="flex items-center gap-2.5 h-10 text-sm text-[#111111] cursor-pointer">
          <input
            type="checkbox"
            checked={hasRoomOnly}
            onChange={(e) => setHasRoomOnly(e.target.checked)}
            className="w-4 h-4 accent-[#F26522] rounded"
          />
          <span>Already has a flat/room</span>
        </label>
      </Card>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((rm) => (
          <Card
            key={rm.id}
            padding="md"
            className="flex flex-col justify-between gap-4 hover:border-[#F26522]/60 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FFF3EC] text-[#F26522] font-display font-bold text-lg flex items-center justify-center shrink-0">
                    {rm.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h2 className="font-display text-base sm:text-lg font-bold text-[#111111]">
                        {rm.name}, {rm.age}
                      </h2>
                      <span className="text-xs text-[#6B7280]">· {rm.gender}</span>
                    </div>
                    <p className="text-xs font-medium text-[#F26522] flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{rm.occupation} · {rm.institutionOrCompany}</span>
                    </p>
                  </div>
                </div>
                <VerificationBadge level={rm.verificationLevel} />
              </div>

              <p className="mt-4 text-sm text-[#6B7280] leading-relaxed">{rm.bio}</p>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#111111]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#F26522]" />
                  {rm.preferredLocalities.join(', ')}
                </span>
                <span className="tabular-nums font-semibold text-[#111111]">
                  Budget ≤ {formatINR(rm.budgetMax, 'month')}
                </span>
                <span className="text-[#6B7280]">Move-in: {rm.moveInMonth}</span>
                <span className="font-medium text-[#F26522]">
                  {rm.hasRoomAlready ? 'Has Flat / Room Ready' : 'Team Up to Rent Together'}
                </span>
              </div>

              <div className="mt-3 text-xs text-[#6B7280]">
                Lifestyle: {rm.habits.join(' · ')}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold text-[#F26522] tabular-nums">
                {rm.matchScore}% Lifestyle Compatibility
              </div>
              <Button
                variant={rm.connected ? 'outline' : 'primary'}
                size="small"
                onClick={() => toggleRoommateConnect(rm.id)}
                icon={rm.connected ? <Check className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                className={rm.connected ? 'bg-[#FFF3EC] border-[#FBD5BF] text-[#F26522]' : ''}
              >
                {rm.connected ? 'Request Sent' : 'Connect Privately'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState
          className="mt-6"
          icon={<Users className="w-6 h-6" />}
          title="No roommate profiles match those filters"
          description="Try increasing your monthly share slider or selecting All Anand Localities."
          actionLabel="Reset Filters"
          onAction={() => {
            setLocality('All');
            setGender('All');
            setMaxBudget(10000);
            setHasRoomOnly(false);
          }}
        />
      )}
    </div>
  );
};
