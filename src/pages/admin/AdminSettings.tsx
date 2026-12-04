import React, { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { apiRequest } from '../../services/apiClient';
import { formatINR } from '../../utils/formatters';
import { validateRequired } from '../../utils/validators';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Table } from '../../components/common/Table';
import { buildAdminNavItems } from './adminNav';

export const AdminSettings: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    enquiries,
    users,
    reportsAppeals,
    tickets,
    docReviews,
    videoReviews,
    geoLocalities,
    toggleGeoLocality,
    auditLogs,
    invoices,
    pushToast,
    resetDemoData,
  } = useMarketplace();

  const [subTab, setSubTab] = useState<'geo' | 'content' | 'audit' | 'payouts' | 'policy'>('geo');
  const [confirmReset, setConfirmReset] = useState(false);
  const [seoTitle, setSeoTitle] = useState(
    'ZERO BROKER PROPERTY — Buy, Sell & Rent Direct Owner Properties in Anand'
  );
  const [seoDesc, setSeoDesc] = useState(
    'Discover verified flats, independent houses, student rooms, PGs, and compatible roommates in Anand & Vallabh Vidyanagar with zero brokerage and direct owner contact.'
  );
  const [seoErrors, setSeoErrors] = useState<{ title?: string; desc?: string }>({});
  const [notifyTemplate, setNotifyTemplate] = useState(
    'Namaste {{owner_name}}, your Anand property {{property_id}} is now Approved and live on ZERO BROKER PROPERTY with direct owner-to-customer discovery.'
  );
  const [templateError, setTemplateError] = useState('');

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
      activeTab="settings"
      onSelectTab={() => {}}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              Platform Controls, Geo &amp; Audit Logs
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Manage Anand launch localities, SEO metadata, notification templates, payouts ledger, and demo reset.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 bg-white border border-[#E5E7EB] p-1 rounded-lg max-w-full">
            {[
              { id: 'geo', label: 'Geo Manager' },
              { id: 'content', label: 'SEO & Templates' },
              { id: 'audit', label: 'Audit Logs' },
              { id: 'payouts', label: 'Payouts' },
              { id: 'policy', label: 'System & Demo Reset' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id as typeof subTab)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  subTab === t.id
                    ? 'bg-[#F26522] text-white'
                    : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {subTab === 'geo' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {geoLocalities.map((g) => (
              <Card key={g.name} padding="sm" className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-[#111111]">{g.name}</div>
                  <div className="text-xs text-[#6B7280] tabular-nums">
                    PIN {g.pinCode} · Avg 2 BHK: {formatINR(g.avgRent2BHK, 'month')}
                  </div>
                </div>
                <Button
                  variant={g.active ? 'outline' : 'ghost'}
                  size="small"
                  onClick={() => toggleGeoLocality(g.name)}
                  className={g.active ? 'bg-[#FFF3EC] border-[#FBD5BF] text-[#C2410C]' : ''}
                >
                  {g.active ? 'Active' : 'Paused'}
                </Button>
              </Card>
            ))}
          </div>
        )}

        {subTab === 'content' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card padding="md">
              <form
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  const titleErr = validateRequired(seoTitle, 'Homepage SEO Title', 10);
                  const descErr = validateRequired(seoDesc, 'Anand Meta Description', 20);
                  if (titleErr || descErr) {
                    setSeoErrors({
                      title: titleErr || undefined,
                      desc: descErr || undefined,
                    });
                    return;
                  }
                  const res = await apiRequest('/api/admin/settings/seo', {
                    method: 'PUT',
                    body: { type: 'seo', seoTitle: seoTitle.trim(), seoDesc: seoDesc.trim() },
                  });
                  if (!res.ok) {
                    setSeoErrors({
                      title: res.fieldErrors?.seoTitle,
                      desc: res.fieldErrors?.seoDesc || res.error,
                    });
                    return;
                  }
                  setSeoErrors({});
                  pushToast('SEO metadata saved (server-validated)');
                }}
                className="space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#111111]">Content &amp; SEO Manager</h2>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">
                    Homepage SEO Title (Anand Launch) <span className="text-red-600">*</span>
                  </label>
                  <input
                    value={seoTitle}
                    onChange={(e) => {
                      setSeoTitle(e.target.value);
                      if (seoErrors.title) setSeoErrors((prev) => ({ ...prev, title: undefined }));
                    }}
                    className={`w-full h-10 px-3 rounded-lg border text-sm text-[#111111] focus:outline-none focus:border-[#F26522] ${
                      seoErrors.title ? 'border-red-500' : 'border-[#E5E7EB]'
                    }`}
                  />
                  {seoErrors.title && (
                    <p className="mt-1 text-xs font-medium text-red-700">{seoErrors.title}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#6B7280] mb-1">
                    Anand Meta Description <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={seoDesc}
                    onChange={(e) => {
                      setSeoDesc(e.target.value);
                      if (seoErrors.desc) setSeoErrors((prev) => ({ ...prev, desc: undefined }));
                    }}
                    className={`w-full p-3 rounded-lg border text-sm text-[#111111] focus:outline-none focus:border-[#F26522] ${
                      seoErrors.desc ? 'border-red-500' : 'border-[#E5E7EB]'
                    }`}
                  />
                  {seoErrors.desc && (
                    <p className="mt-1 text-xs font-medium text-red-700">{seoErrors.desc}</p>
                  )}
                </div>
                <Button type="submit" variant="primary" size="small">
                  Save SEO Settings
                </Button>
              </form>
            </Card>

            <Card padding="md">
              <form
                noValidate
                onSubmit={async (e) => {
                  e.preventDefault();
                  const tplErr = validateRequired(notifyTemplate, 'Notification template', 15);
                  if (tplErr) {
                    setTemplateError(tplErr);
                    return;
                  }
                  const res = await apiRequest('/api/admin/settings/seo', {
                    method: 'PUT',
                    body: { type: 'template', notifyTemplate: notifyTemplate.trim() },
                  });
                  if (!res.ok) {
                    setTemplateError(res.fieldErrors?.notifyTemplate || res.error || 'Template validation failed.');
                    return;
                  }
                  setTemplateError('');
                  pushToast('Notification template updated (server-validated)');
                }}
                className="space-y-4"
              >
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  Notification Templates (Demo)
                </h2>
                <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] space-y-2">
                  <div className="text-xs font-semibold text-[#F26522]">Listing Approved Alert</div>
                  <textarea
                    rows={3}
                    value={notifyTemplate}
                    onChange={(e) => {
                      setNotifyTemplate(e.target.value);
                      if (templateError) setTemplateError('');
                    }}
                    className={`w-full p-2.5 rounded-lg border bg-white text-xs text-[#111111] focus:outline-none focus:border-[#F26522] ${
                      templateError ? 'border-red-500' : 'border-[#E5E7EB]'
                    }`}
                  />
                  {templateError && (
                    <p className="text-xs font-medium text-red-700">{templateError}</p>
                  )}
                </div>
                <Button type="submit" variant="primary" size="small">
                  Save Template
                </Button>
              </form>
            </Card>
          </div>
        )}

        {subTab === 'audit' && (
          <Table
            data={auditLogs}
            rowKey={(log) => log.id}
            pageSize={8}
            columns={[
              {
                key: 'id',
                header: 'ID',
                render: (log) => <span className="font-mono text-xs text-[#111111]">{log.id}</span>,
              },
              {
                key: 'actor',
                header: 'Actor',
                render: (log) => <span className="text-xs font-medium text-[#111111]">{log.actor}</span>,
              },
              {
                key: 'action',
                header: 'Action',
                render: (log) => <span className="text-xs font-semibold text-[#F26522]">{log.action}</span>,
              },
              {
                key: 'target',
                header: 'Target',
                render: (log) => <span className="text-xs text-[#111111]">{log.target}</span>,
              },
              {
                key: 'timestamp',
                header: 'Timestamp',
                render: (log) => (
                  <span className="text-xs text-[#6B7280] tabular-nums">{log.timestamp}</span>
                ),
              },
            ]}
          />
        )}

        {subTab === 'payouts' && (
          <Table
            data={invoices}
            rowKey={(inv) => inv.id}
            columns={[
              {
                key: 'id',
                header: 'Reference',
                render: (inv) => <span className="font-mono text-xs text-[#111111]">{inv.id}</span>,
              },
              {
                key: 'description',
                header: 'Description',
                render: (inv) => <span className="text-[#111111]">{inv.description}</span>,
              },
              {
                key: 'amount',
                header: 'Amount',
                align: 'right',
                render: (inv) => (
                  <span className="font-mono tabular-nums text-[#111111]">
                    {formatINR(inv.amount)}
                  </span>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (inv) => (
                  <span className="text-xs font-semibold text-[#F26522]">{inv.status}</span>
                ),
              },
            ]}
          />
        )}

        {subTab === 'policy' && (
          <Card padding="md" className="max-w-2xl space-y-5">
            <div className="flex items-center gap-2 text-sm text-[#111111] font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#F26522]" />
              Strict Zero-Brokerage Auto-Screening Enabled
            </div>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              All Phase 1 Anand property submissions enter the Pending queue until approved by an Administrator or passed by a Field Agent on ZERO BROKER PROPERTY.
            </p>
            <div className="pt-4 border-t border-[#E5E7EB]">
              <div className="text-xs font-semibold text-[#111111] mb-2">
                Demo State Maintenance
              </div>
              <Button
                variant="outline"
                size="small"
                icon={<RotateCcw className="w-3.5 h-3.5" />}
                onClick={() => setConfirmReset(true)}
              >
                Reset Marketplace Demo Data
              </Button>
            </div>
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset Marketplace Demo Data?"
        description="This restores initial Anand properties, enquiries, visits, and moderation records in localStorage without logging you out."
        confirmLabel="Reset Demo Data"
        tone="danger"
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </DashboardLayout>
  );
};
