'use client';

import type { ReactNode } from 'react';

import Link from 'next/link';

import type {
  ModerationControllerFindAll200DataDataItem,
  ProductMediaControllerFindAll200DataItem,
} from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Badge } from '@/shared/components/ui/badge';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { ExternalLink, ImageIcon, Package } from 'lucide-react';

interface AdminReviewListingDetailsProps {
  detail: ModerationControllerFindAll200DataDataItem;
  galleryItems: ProductMediaControllerFindAll200DataItem[];
  activePhotoUrl: string | null;
  measurementEntries: Array<[string, unknown]>;
  moderationReason?: string | null;
  onSelectPhoto: (url: string) => void;
  actions?: ReactNode;
}

function formatAngle(angle?: string | null) {
  if (!angle) return null;
  return angle
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function AdminReviewListingDetails({
  detail,
  galleryItems,
  activePhotoUrl,
  measurementEntries,
  moderationReason,
  onSelectPhoto,
  actions,
}: AdminReviewListingDetailsProps) {
  const activeItem = galleryItems.find((item) => item.url === activePhotoUrl);
  const activeAngle = formatAngle(activeItem?.angle);
  const hasDisclosures =
    measurementEntries.length > 0 ||
    Boolean(detail.repairs) ||
    detail.defects.length > 0;
  const pkg = detail.shippingPackage;

  return (
    <>
      {/* Left Column: Full Product Gallery (matching ProductDetailPage) */}
      <div className="space-y-4 md:col-span-6">
        <div className="bg-rewear-soft border-rewear-border relative aspect-[4/5] w-full overflow-hidden rounded-none border">
          <ProductPhoto
            url={activePhotoUrl}
            title={detail.title}
            sizes="(min-width: 768px) 480px, 100vw"
          />
          {activeAngle && (
            <span className="bg-rewear-text/85 text-rewear-surface absolute top-3 left-3 px-2.5 py-1 text-xs font-semibold">
              {activeAngle}
            </span>
          )}
          <span className="bg-rewear-surface/90 text-rewear-text border-rewear-border absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1 text-xs font-semibold">
            <ImageIcon size={12} aria-hidden="true" />
            {galleryItems.length || detail.mediaCount}{' '}
            {(galleryItems.length || detail.mediaCount) === 1
              ? 'photo'
              : 'photos'}
          </span>
        </div>

        {galleryItems.length > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {galleryItems.map((item, idx) => {
              const isSelected = activePhotoUrl === item.url;
              const angleLabel = formatAngle(item.angle);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPhoto(item.url)}
                  className={`bg-rewear-soft relative size-20 shrink-0 cursor-pointer overflow-hidden rounded-none border-2 transition ${
                    isSelected
                      ? 'border-rewear-text ring-rewear-text ring-1'
                      : 'border-rewear-border opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`View ${item.angle ?? `photo ${idx + 1}`}`}
                >
                  <ProductPhoto
                    url={item.url}
                    title={item.angle ?? detail.title}
                    sizes="80px"
                  />
                  {angleLabel && (
                    <span className="bg-rewear-text/75 text-rewear-surface absolute inset-x-0 bottom-0 truncate px-1 py-0.5 text-center text-[10px] font-semibold">
                      {angleLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Column: Complete Product Details & Moderation Controls */}
      <div className="space-y-5 md:col-span-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              {detail.status
                .toLowerCase()
                .replaceAll('_', ' ')
                .replace(/^\w/, (c) => c.toUpperCase())}
            </Badge>
            {detail.shop?.id && (
              <Link
                href={`/shops/${detail.shop.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-rewear-muted hover:text-rewear-text inline-flex items-center gap-1 text-xs font-semibold underline-offset-4 hover:underline"
              >
                <span>{detail.shop.name}</span>
                <ExternalLink size={12} aria-hidden="true" />
              </Link>
            )}
          </div>
          <h3 className="text-rewear-text text-2xl leading-tight font-semibold tracking-[-0.02em]">
            {detail.title ?? 'Untitled listing'}
          </h3>
          <p className="text-rewear-text text-2xl font-semibold tabular-nums">
            {formatPrice(detail.price)}
          </p>
        </div>

        <dl className="border-rewear-border bg-rewear-soft/60 grid grid-cols-2 gap-4 rounded-none border p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-rewear-muted text-xs font-semibold">
              Condition
            </dt>
            <dd className="text-rewear-text mt-0.5 font-semibold">
              {formatCondition(detail.condition) ?? 'Not specified'}
            </dd>
          </div>
          <div>
            <dt className="text-rewear-muted text-xs font-semibold">Size</dt>
            <dd className="text-rewear-text mt-0.5 font-semibold">
              {detail.size || 'Not specified'}
            </dd>
          </div>
          <div>
            <dt className="text-rewear-muted text-xs font-semibold">Brand</dt>
            <dd className="text-rewear-text mt-0.5 font-semibold">
              {detail.brand || 'Unbranded'}
            </dd>
          </div>
          <div>
            <dt className="text-rewear-muted text-xs font-semibold">Color</dt>
            <dd className="text-rewear-text mt-0.5 font-semibold">
              {detail.color || 'Not specified'}
            </dd>
          </div>
          <div>
            <dt className="text-rewear-muted text-xs font-semibold">
              Category
            </dt>
            <dd className="text-rewear-text mt-0.5 font-semibold">
              {detail.category?.name ?? 'Uncategorized'}
            </dd>
          </div>
          {pkg && (
            <div>
              <dt className="text-rewear-muted inline-flex items-center gap-1 text-xs font-semibold">
                <Package size={12} aria-hidden="true" />
                Parcel
              </dt>
              <dd className="text-rewear-text mt-0.5 text-xs font-semibold tabular-nums">
                {pkg.weightGrams}g · {pkg.lengthCm}×{pkg.widthCm}×{pkg.heightCm}
                cm
              </dd>
            </div>
          )}
        </dl>

        <div className="space-y-1.5">
          <h4 className="text-rewear-muted text-xs font-semibold uppercase">
            Description
          </h4>
          <p className="text-rewear-text text-sm leading-relaxed whitespace-pre-line">
            {detail.description || 'No description provided.'}
          </p>
        </div>

        {hasDisclosures && (
          <div className="border-rewear-border space-y-2.5 rounded-none border p-4 text-sm">
            <h4 className="text-rewear-text text-xs font-semibold uppercase">
              Condition disclosures
            </h4>
            {measurementEntries.length > 0 && (
              <p className="text-rewear-text text-xs">
                <span className="text-rewear-muted font-semibold">
                  Measurements:{' '}
                </span>
                {measurementEntries
                  .map(([key, value]) => `${key} ${value}cm`)
                  .join(' · ')}
              </p>
            )}
            {detail.repairs && (
              <p className="text-rewear-text text-xs">
                <span className="text-rewear-muted font-semibold">
                  Repairs:{' '}
                </span>
                {detail.repairs}
              </p>
            )}
            {detail.defects.length > 0 && (
              <div className="space-y-1 text-xs">
                <p className="text-rewear-muted font-semibold">
                  Reported defects:
                </p>
                <ul className="text-rewear-text list-disc space-y-1 pl-5">
                  {detail.defects.map((defect, index) => (
                    <li key={index}>{defect.description}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {moderationReason && (
          <div className="rounded-none border border-red-200 bg-red-50 p-4 text-sm">
            <p className="font-semibold text-[#BA1A1A]">Last moderation note</p>
            <p className="mt-1 text-red-900">{moderationReason}</p>
          </div>
        )}

        {actions}
      </div>
    </>
  );
}
