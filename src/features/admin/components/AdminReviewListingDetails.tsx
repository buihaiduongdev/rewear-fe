'use client';

import type {
  ModerationControllerFindAll200DataDataItem,
  ProductMediaControllerFindAll200DataItem,
} from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { formatCondition, formatPrice } from '@/shared/utils/product';
import { ImageIcon } from 'lucide-react';

interface AdminReviewListingDetailsProps {
  detail: ModerationControllerFindAll200DataDataItem;
  galleryItems: ProductMediaControllerFindAll200DataItem[];
  activePhotoUrl: string | null;
  measurementEntries: Array<[string, unknown]>;
  moderationReason?: string | null;
  onSelectPhoto: (url: string) => void;
}

export function AdminReviewListingDetails({
  detail,
  galleryItems,
  activePhotoUrl,
  measurementEntries,
  moderationReason,
  onSelectPhoto,
}: AdminReviewListingDetailsProps) {
  const hasDisclosures =
    measurementEntries.length > 0 ||
    Boolean(detail.repairs) ||
    detail.defects.length > 0;

  return (
    <>
      <div className="space-y-3">
        <div className="bg-rewear-soft border-rewear-border relative aspect-[4/3] w-full overflow-hidden rounded-[8px] border">
          <ProductPhoto
            url={activePhotoUrl}
            title={detail.title}
            sizes="600px"
          />
          <span className="bg-rewear-surface/90 text-rewear-text border-rewear-border absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-mono text-xs font-semibold">
            <ImageIcon size={12} aria-hidden="true" />
            {detail.mediaCount} {detail.mediaCount === 1 ? 'photo' : 'photos'}
          </span>
        </div>

        {galleryItems.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {galleryItems.map((item) => {
              const isSelected = activePhotoUrl === item.url;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPhoto(item.url)}
                  className={`bg-rewear-soft relative size-16 shrink-0 cursor-pointer overflow-hidden rounded-[8px] border transition ${
                    isSelected
                      ? 'border-rewear-text ring-rewear-text ring-1'
                      : 'border-rewear-border opacity-75 hover:opacity-100'
                  }`}
                  aria-label={`View ${item.angle ?? 'product'} photo`}
                >
                  <ProductPhoto
                    url={item.url}
                    title={item.angle ?? detail.title}
                    sizes="64px"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="text-rewear-text text-lg font-semibold">
          {detail.title ?? 'Untitled listing'}
        </h3>
        <p className="text-rewear-text text-sm leading-relaxed whitespace-pre-line">
          {detail.description || 'No description provided.'}
        </p>
      </div>

      <dl className="border-rewear-border bg-rewear-soft/60 grid grid-cols-2 gap-4 rounded-[8px] border p-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-rewear-muted text-xs font-semibold">Condition</dt>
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
          <dt className="text-rewear-muted text-xs font-semibold">Price</dt>
          <dd className="text-rewear-text mt-0.5 font-mono font-semibold tabular-nums">
            {formatPrice(detail.price)}
          </dd>
        </div>
        <div>
          <dt className="text-rewear-muted text-xs font-semibold">Status</dt>
          <dd className="text-rewear-text mt-0.5 font-semibold">
            {detail.status}
          </dd>
        </div>
      </dl>

      {hasDisclosures && (
        <div className="border-rewear-border space-y-3 rounded-[8px] border p-4 text-sm">
          <h4 className="text-rewear-text font-semibold">
            Condition disclosures
          </h4>
          {measurementEntries.length > 0 && (
            <p className="text-rewear-text">
              <span className="text-rewear-muted font-semibold">
                Measurements:{' '}
              </span>
              <span className="font-mono text-xs">
                {measurementEntries
                  .map(([key, value]) => `${key} ${value}cm`)
                  .join(' · ')}
              </span>
            </p>
          )}
          {detail.repairs && (
            <p className="text-rewear-text">
              <span className="text-rewear-muted font-semibold">Repairs: </span>
              {detail.repairs}
            </p>
          )}
          {detail.defects.length > 0 && (
            <div className="space-y-1">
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
        <div className="rounded-[8px] border border-red-200 bg-red-50 p-4 text-sm">
          <p className="font-semibold text-[#BA1A1A]">Last moderation note</p>
          <p className="mt-1 text-red-900">{moderationReason}</p>
        </div>
      )}
    </>
  );
}
