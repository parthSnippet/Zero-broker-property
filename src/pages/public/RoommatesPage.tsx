import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, GraduationCap, MapPin, UserPlus, Users } from 'lucide-react';
import { ANAND_LOCALITIES, formatINR } from '../../data/mockData';
import { useMarketplace } from '../../context/MarketplaceContext';
import { VerificationBadge } from '../../components/common/UIPrimitives';
import { AnandLocality } from '../../types/marketplace';

export const RoommatesPage: React.FC = () => {
  const { roommates, toggleRoommateConnect } = useMarketplace();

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-[#E5E7EB] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#F26522]">
            Student & Young Professional Community · Anand
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            Find a Verified Roommate in Anand
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Connect with SPU, BVM, Karamsad Medical students and working professionals with matching habits and budget.
          </p>
        </div>

        <Link
          to="/seeker"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Edit My Roommate Profile
        </Link>
      </div>

      <div className="mt-6 bg-white border border-[#E5E7EB] rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1">
            Preferred Locality
          </label>
          <select
            value={locality}
            onChange={(e) => setLocality(e.target.value as AnandLocality | 'All')}
            className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
          >
            <option value="All">All Anand Localities</option>
            {ANAND_LOCALITIES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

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
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((rm) => (
          <div
            key={rm.id}
            className="bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#FFF3EC] text-[#F26522] font-display font-bold text-lg flex items-center justify-center shrink-0">
                    {rm.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-[#111111]">
                        {rm.name}, {rm.age}
                      </h3>
                      <span className="text-xs text-[#6B7280]">· {rm.gender}</span>
                    </div>
                    <p className="text-xs font-medium text-[#F26522] flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {rm.occupation} · {rm.institutionOrCompany}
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

            <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
              <div className="text-xs font-semibold text-[#F26522] tabular-nums">
                {rm.matchScore}% Lifestyle Compatibility
              </div>
              <button
                type="button"
                onClick={() => toggleRoommateConnect(rm.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  rm.connected
                    ? 'bg-[#FFF3EC] text-[#F26522] border border-[#FBD5BF]'
                    : 'bg-[#F26522] text-white hover:bg-[#D95316]'
                }`}
              >
                {rm.connected ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Request Sent
                  </>
                ) : (
                  <>
                    <Users className="w-3.5 h-3.5" />
                    Connect Privately
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="mt-6 bg-white border border-[#E5E7EB] rounded-xl p-10 text-center">
          <p className="font-display text-base font-semibold text-[#111111]">
            No roommate profiles match those filters
          </p>
          <p className="mt-1 text-sm text-[#6B7280]">
            Try increasing your monthly share slider or selecting All Anand Localities.
          </p>
        </div>
      )}
    </div>
  );
};
