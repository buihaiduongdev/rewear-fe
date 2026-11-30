'use client';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';

const PLATFORM_POLICIES = [
  {
    label: 'Buyer protection & escrow hold',
    value: '72 hours after delivery',
    detail:
      'Confirming receipt releases funds early without shortening the 72h issue reporting window.',
  },
  {
    label: 'Seller dispute response SLA',
    value: '1 business day',
    detail: 'Measured on Vietnam business days (ICT, Mon–Fri 17:00).',
  },
  {
    label: 'Admin dispute review SLA',
    value: '3–5 business days',
    detail:
      'Standard 3 business days; extendable once to 5 business days with a logged reason.',
  },
  {
    label: 'Reconsideration / appeal window',
    value: '2 business days',
    detail:
      'One-time appeal per decision before finalization; admin appeal review due in 2 business days.',
  },
  {
    label: 'Return parcel handover & KYC grace',
    value: '5 days handover · 30 days KYC grace',
    detail:
      'Approved returns require drop-off within 5 days; expired seller IDs get a 30-day renewal grace period.',
  },
];

export function AdminCodSettingsPage() {
  return (
    <AdminWorkspaceLayout activeNav="settings" title="COD & Settings">
      <div className="space-y-8">
        <div>
          <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em]">
            COD &amp; system settings
          </h1>
          <p className="text-rewear-muted mt-1 text-sm">
            COD collections are reconciled through shipment updates. Review
            order shipment status for carrier collection progress.
          </p>
        </div>
        {/* Platform Policy Parameters (Read-only summary matching Figma 23) */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold">
              Platform policy parameters
            </h2>
            <p className="text-rewear-muted text-sm">
              Read-only reference of enforced escrow, SLA, and seller compliance
              windows.
            </p>
          </div>
          <div className="border-rewear-border divide-rewear-border divide-y rounded-lg border bg-white">
            {PLATFORM_POLICIES.map((policy) => (
              <div
                key={policy.label}
                className="flex flex-wrap items-start justify-between gap-4 p-5"
              >
                <div className="max-w-xl">
                  <h3 className="text-sm font-semibold">{policy.label}</h3>
                  <p className="text-rewear-muted mt-1 text-xs leading-5">
                    {policy.detail}
                  </p>
                </div>
                <span className="bg-rewear-soft rounded-lg px-3 py-1.5 font-mono text-xs font-bold">
                  {policy.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminWorkspaceLayout>
  );
}
