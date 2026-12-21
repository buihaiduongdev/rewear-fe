'use client';

import {
  type DisputeEvidenceView,
} from '@/modules/disputes/api';
import {
  disputeControllerAdminDownload,
  disputeControllerDownload,
} from '@/shared/api/generated/disputes/disputes';
import { useQuery } from '@tanstack/react-query';
import { FileText, Film } from 'lucide-react';

function DisputeEvidenceItem({
  orderId,
  evidence,
  isAdmin = false,
  sizeClassName = 'size-20',
  onDownload,
}: {
  orderId: string;
  evidence: DisputeEvidenceView;
  isAdmin?: boolean;
  sizeClassName?: string;
  onDownload: (evidenceId: string) => void;
}) {
  const isImage = evidence.mimeType?.startsWith('image/');
  const isVideo = evidence.mimeType?.startsWith('video/');
  const label = isVideo ? 'Video' : isImage ? 'Image' : 'Attachment';

  const urlQuery = useQuery({
    queryKey: [
      'dispute-evidence-url',
      isAdmin ? 'admin' : 'party',
      orderId,
      evidence.id,
    ],
    queryFn: async () => {
      const res = isAdmin
        ? await disputeControllerAdminDownload(orderId, evidence.id)
        : await disputeControllerDownload(orderId, evidence.id);
      return res.data.url;
    },
    enabled: Boolean(isImage && orderId),
    staleTime: 4 * 60 * 1000,
    retry: false,
    meta: { skipErrorToast: true },
  });

  if (isImage && urlQuery.data) {
    return (
      <button
        type="button"
        onClick={() => onDownload(evidence.id)}
        title={`Open ${label}`}
        className={`border-rewear-border hover:border-rewear-text/50 group relative ${sizeClassName} overflow-hidden border transition-colors`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={urlQuery.data}
          alt={label}
          className="h-full w-full object-cover"
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onDownload(evidence.id)}
      className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 items-center gap-2 border px-3 text-xs font-semibold"
    >
      {isVideo ? <Film size={14} /> : <FileText size={14} />}
      <span>{label}</span>
    </button>
  );
}

export function DisputeEvidenceList({
  orderId,
  evidence,
  title = 'Submitted evidence',
  isAdmin = false,
  size = 'md',
  onDownload,
}: {
  orderId: string;
  evidence: DisputeEvidenceView[];
  title?: string;
  isAdmin?: boolean;
  size?: 'md' | 'lg';
  onDownload: (evidenceId: string) => void;
}) {
  if (evidence.length === 0) return null;

  const sizeClassName =
    size === 'lg'
      ? evidence.length === 1
        ? 'size-32 sm:size-36'
        : 'size-24'
      : 'size-20';

  return (
    <div className="space-y-2">
      {title && <p className="text-sm font-semibold">{title}</p>}
      <div className="flex flex-wrap gap-2">
        {evidence.map((ev) => (
          <DisputeEvidenceItem
            key={ev.id}
            orderId={orderId}
            evidence={ev}
            isAdmin={isAdmin}
            sizeClassName={sizeClassName}
            onDownload={onDownload}
          />
        ))}
      </div>
    </div>
  );
}
