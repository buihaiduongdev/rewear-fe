'use client';

import Link from 'next/link';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

export type PolicyModalType = 'help' | 'returns' | 'privacy' | null;

type PolicyCopy = {
  title: string;
  description: string;
  boxTitle: string;
  boxBadge: string;
  boxBody: string;
  sectionTitle: string;
  paragraphs: string[];
};

const POLICY_COPY: Record<Exclude<PolicyModalType, null>, PolicyCopy> = {
  help: {
    title: 'How RE.WEAR works',
    description:
      'Independent sellers list pre-owned pieces. Every order is held in escrow until delivery.',
    boxTitle: 'Buyer & seller support',
    boxBadge: 'Escrow protected',
    boxBody:
      'Check measurements and disclosed flaws before ordering, or message the seller directly on any listing.',
    sectionTitle: 'Orders & guidance',
    paragraphs: [
      'Payments stay protected until 72 hours after delivery so you have time to inspect your piece.',
      'Need step-by-step details on sizing, shipping, or selling? Open the full help page below.',
    ],
  },
  returns: {
    title: 'Buying secondhand',
    description:
      'Check the photos, measurements and disclosed flaws before buying.',
    boxTitle: 'Report an issue',
    boxBadge: 'Within 72h of delivery',
    boxBody: 'Confirming receipt does not shorten this window.',
    sectionTitle: 'Returns & refunds',
    paragraphs: [
      'Approved returns are refunded after the return is verified.',
      'Partial returns cover approved items. Shipping refunds require review. Buyer-caused damage and disclosed flaws are not seller-fault refunds.',
    ],
  },
  privacy: {
    title: 'Privacy policy',
    description:
      'How RE.WEAR protects your personal data and marketplace transactions.',
    boxTitle: 'Secure payment',
    boxBadge: 'Escrow protected',
    boxBody:
      'Funds unlock 72 hours after delivery, covered by RE.WEAR Buyer & Seller Escrow Protection.',
    sectionTitle: 'Data & shipping disclosures',
    paragraphs: [
      'Your dispatch and delivery address is securely passed to logistics partners strictly for order fulfillment.',
      'Personal contact details and account credentials stay protected and are never sold to external third-party advertisers.',
    ],
  },
};

type Props = {
  openType: PolicyModalType;
  onClose: () => void;
};

export function PolicyModals({ openType, onClose }: Props) {
  const copy = openType ? POLICY_COPY[openType] : null;

  return (
    <Dialog
      open={copy !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="border-rewear-border bg-rewear-surface max-w-[520px] rounded-none border p-8 shadow-2xl sm:max-w-[520px]"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-rewear-muted hover:text-rewear-text inline-flex min-h-11 cursor-pointer items-center gap-1 text-sm font-semibold transition"
          >
            <span>Close</span>
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {copy && (
          <div className="space-y-6">
            <DialogHeader className="gap-2">
              <DialogTitle className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em]">
                {copy.title}
              </DialogTitle>
              <DialogDescription className="text-rewear-text text-base leading-6">
                {copy.description}
              </DialogDescription>
            </DialogHeader>

            <div className="bg-rewear-soft space-y-2 p-4">
              <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                <span>{copy.boxTitle}</span>
                <span className="text-rewear-muted">{copy.boxBadge}</span>
              </div>
              <p className="text-rewear-muted text-sm leading-5">
                {copy.boxBody}
              </p>
            </div>

            <div className="space-y-4 text-base leading-6">
              <span className="text-rewear-text block text-sm font-semibold">
                {copy.sectionTitle}
              </span>
              {copy.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-rewear-muted">
                  {paragraph}
                </p>
              ))}
              {openType === 'help' && (
                <Link
                  href="/help"
                  onClick={onClose}
                  className="text-rewear-text inline-flex min-h-10 items-center text-sm font-semibold underline underline-offset-4 hover:opacity-80"
                >
                  Open full help guide
                </Link>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
