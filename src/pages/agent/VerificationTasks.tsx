import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { verificationService } from '../../services/verificationService';
import { validateRequired } from '../../utils/validators';
import { IMG_2BHK, IMG_3BHK, IMG_HERO } from '../../mock';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { PageHeading } from '../../components/common/PageHeading';
import { buildAgentNavItems } from './agentNav';
import { FieldVisitTask } from '../../types/marketplace';

export const VerificationTasks: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const {
    fieldVisits,
    checkInFieldVisit,
    toggleFieldChecklist,
    addFieldPhoto,
    updateFieldNotes,
    submitFieldResult,
  } = useMarketplace();

  const assignedVisits = verificationService.getFieldVisitsForAgent(
    fieldVisits,
    user?.id || 'AGT-401'
  );

  const initialVisitParam = searchParams.get('visit');
  const [selectedId, setSelectedId] = useState<string>(
    initialVisitParam || assignedVisits[0]?.id || 'FV-101'
  );
  const [mobileView, setMobileView] = useState<'list' | 'detail'>(
    initialVisitParam ? 'detail' : 'list'
  );
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialVisitParam) {
      setSelectedId(initialVisitParam);
      setMobileView('detail');
    }
  }, [initialVisitParam]);

  const activeVisit =
    assignedVisits.find((v) => v.id === selectedId) || assignedVisits[0];

  const stats = dashboardService.getAgentStats(assignedVisits);
  const navItems = buildAgentNavItems({
    pendingCount: stats.pendingCount,
    assignedCount: stats.totalAssigned,
  });

  const completedChecklistCount =
    activeVisit?.checklist.filter((c) => c.checked).length || 0;

  const handleSelectVisit = (id: string) => {
    setSelectedId(id);
    setValidationError('');
    setMobileView('detail');
  };

  const handleResult = (res: FieldVisitTask['result']) => {
    if (!activeVisit) return;
    if (res === 'Passed') {
      if (!activeVisit.checkedIn) {
        setValidationError('Please complete GPS Check-In at the property gate before marking Passed (L4).');
        return;
      }
      if (completedChecklistCount < activeVisit.checklist.length) {
        setValidationError(
          `Please complete all ${activeVisit.checklist.length} on-site checklist items before marking Passed (L4).`
        );
        return;
      }
    }
    if (res === 'Needs Follow-up' || res === 'Failed') {
      const notesErr = validateRequired(activeVisit.notes, 'Field Agent Visit Notes', 5);
      if (notesErr) {
        setValidationError(
          `Please enter visit notes (at least 5 characters) explaining why this visit is marked ${res}.`
        );
        return;
      }
    }
    setValidationError('');
    submitFieldResult(activeVisit.id, res);
  };

  return (
    <DashboardLayout
      portalTitle="Field Verification Portal"
      userName={user?.name || 'Chirag Parmar'}
      userSubtitle={`${user?.id || 'AGT-401'} · Anand & V V Nagar Zone`}
      navItems={navItems}
      activeTab="tasks"
      onSelectTab={() => {}}
    >
      <div className="space-y-6">
        <PageHeading
          title="Field Verification Tasks"
          subtitle="Anand & Vallabh Vidyanagar · L4 physical inspection checklist, GPS check-in, and site photos."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section
            className={`lg:col-span-5 space-y-3 ${
              mobileView === 'detail' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div>
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Today&apos;s Field Visits ({assignedVisits.length})
              </h2>
            </div>

          <div className="space-y-3">
            {assignedVisits.map((fv) => {
              const selected = fv.id === activeVisit?.id;
              return (
                <button
                  key={fv.id}
                  type="button"
                  onClick={() => handleSelectVisit(fv.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors min-h-[76px] ${
                    selected
                      ? 'bg-[#FFF3EC] border-[#F26522]'
                      : 'bg-white border-[#E5E7EB] hover:border-[#F26522]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#F26522]">
                      {fv.id} · {fv.scheduledSlot}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        fv.result === 'Passed'
                          ? 'text-emerald-700'
                          : fv.result === 'Failed'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {fv.result}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-base font-bold text-[#111111]">
                    {fv.propertyTitle}
                  </div>
                  <div className="mt-1 text-xs text-[#6B7280] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-[#F26522]" />
                    <span className="truncate">
                      {fv.locality} · {fv.ownerName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section
          className={`lg:col-span-7 ${
            mobileView === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          {mobileView === 'detail' && (
            <div className="lg:hidden mb-3">
              <Button
                variant="outline"
                size="small"
                onClick={() => setMobileView('list')}
                icon={<ArrowLeft className="w-3.5 h-3.5" />}
              >
                Back to Visit List
              </Button>
            </div>
          )}

          {activeVisit && (
            <Card padding="md" className="space-y-6">
              <div className="pb-4 border-b border-[#E5E7EB]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#F26522]">
                    {activeVisit.id} · {activeVisit.propertyId}
                  </span>
                  <Badge variant="orange" size="sm">
                    Status: {activeVisit.result}
                  </Badge>
                </div>
                <h2 className="mt-1.5 font-display text-xl font-bold text-[#111111]">
                  {activeVisit.propertyTitle}
                </h2>
                <p className="mt-1 text-sm text-[#6B7280]">{activeVisit.address}</p>
                <div className="mt-2 text-xs text-[#111111]">
                  Owner: <strong>{activeVisit.ownerName}</strong> ({activeVisit.ownerPhoneMasked})
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[#111111] flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-[#F26522]" />
                    GPS Check-In (Simulated)
                  </div>
                  <div className="text-xs text-[#6B7280] mt-1 font-mono">
                    {activeVisit.checkedIn
                      ? `${activeVisit.gpsCoords} · ${activeVisit.checkInTime}`
                      : 'Tap Check In upon reaching property gate'}
                  </div>
                </div>
                <Button
                  variant={activeVisit.checkedIn ? 'outline' : 'primary'}
                  onClick={() => {
                    setValidationError('');
                    checkInFieldVisit(
                      activeVisit.id,
                      `22.5562° N, 72.9284° E (${activeVisit.locality}, Anand)`
                    );
                  }}
                  className={
                    activeVisit.checkedIn
                      ? 'bg-[#FFF3EC] border-[#FBD5BF] text-[#C2410C]'
                      : ''
                  }
                >
                  {activeVisit.checkedIn ? 'Checked In ✓' : 'GPS Check-In'}
                </Button>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="font-display text-base font-bold text-[#111111] flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-[#F26522] shrink-0" />
                    On-Site Verification Checklist
                  </h3>
                  <span className="text-xs font-mono font-semibold text-[#F26522] tabular-nums">
                    {completedChecklistCount}/{activeVisit.checklist.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {activeVisit.checklist.map((item) => (
                    <label
                      key={item.id}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border min-h-[48px] cursor-pointer transition-colors ${
                        item.checked
                          ? 'bg-[#FFF3EC] border-[#FBD5BF]'
                          : 'bg-white border-[#E5E7EB] hover:border-[#F26522]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => {
                          setValidationError('');
                          toggleFieldChecklist(activeVisit.id, item.id);
                        }}
                        className="w-5 h-5 accent-[#F26522] shrink-0"
                      />
                      <span className="text-sm text-[#111111]">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <h3 className="font-display text-sm font-bold text-[#111111]">
                    Site Audit Photos ({activeVisit.photos.length})
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => addFieldPhoto(activeVisit.id, IMG_2BHK)}
                      icon={<Camera className="w-3.5 h-3.5" />}
                    >
                      Capture Interior
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => addFieldPhoto(activeVisit.id, IMG_3BHK)}
                      icon={<Camera className="w-3.5 h-3.5" />}
                    >
                      Capture Room
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => addFieldPhoto(activeVisit.id, IMG_HERO)}
                      icon={<Camera className="w-3.5 h-3.5" />}
                    >
                      Capture Exterior
                    </Button>
                  </div>
                </div>
                {activeVisit.photos.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {activeVisit.photos.map((url, idx) => (
                      <img
                        key={`${url}-${idx}`}
                        src={url}
                        alt={`Site audit ${idx + 1}`}
                        className="w-full aspect-[4/3] object-cover rounded-lg border border-[#E5E7EB]"
                      />
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#F7F7F5] border border-dashed border-[#E5E7EB] text-xs text-[#6B7280] text-center">
                    No audit photos attached yet. Tap a capture button above (simulated).
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#6B7280] mb-1.5">
                  Field Agent Visit Notes
                </label>
                <textarea
                  rows={3}
                  value={activeVisit.notes}
                  onChange={(e) => {
                    if (validationError) setValidationError('');
                    updateFieldNotes(activeVisit.id, e.target.value);
                  }}
                  placeholder="Note water pressure, electricity meter, owner presence, or follow-up items..."
                  className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm text-[#111111] focus:outline-none focus:border-[#F26522]"
                />
              </div>

              <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
                {validationError && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                    {validationError}
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <ShieldCheck className="w-4 h-4 text-[#F26522] shrink-0" />
                  <span>
                    Submitting <strong className="text-[#111111]">Passed</strong> upgrades{' '}
                    {activeVisit.propertyId} to <strong className="text-[#111111]">L4: Physically Visited</strong> in Owner &amp; Public views.
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Button
                    variant="primary"
                    size="large"
                    onClick={() => handleResult('Passed')}
                    icon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    Passed (L4)
                  </Button>
                  <Button
                    variant="outline"
                    size="large"
                    onClick={() => handleResult('Needs Follow-up')}
                    className="bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
                  >
                    Needs Follow-up
                  </Button>
                  <Button
                    variant="outline"
                    size="large"
                    onClick={() => handleResult('Failed')}
                    className="bg-red-50 border-red-200 text-red-800 hover:bg-red-100"
                  >
                    Failed
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </section>
        </div>
      </div>
    </DashboardLayout>
  );
};
