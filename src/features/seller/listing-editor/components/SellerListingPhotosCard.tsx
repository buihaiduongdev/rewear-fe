'use client';

import type {
  ProductMediaControllerConfirmUploadBodyAngle,
  ProductMediaControllerFindForManagement200DataItem,
} from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Select } from '@/shared/components/ui/select';
import { Camera, Upload } from 'lucide-react';

type PhotoAngle = NonNullable<ProductMediaControllerConfirmUploadBodyAngle>;

const PHOTO_ANGLES: readonly PhotoAngle[] = [
  'FRONT',
  'BACK',
  'LABEL',
  'DETAIL',
  'DEFECT',
];

export function SellerListingPhotosCard({
  productId,
  angle,
  setAngle,
  busy,
  isLocked,
  mediaItems,
  isMediaError,
  onUpload,
  onUpdatePhoto,
}: {
  productId: string;
  angle: PhotoAngle;
  setAngle: (angle: PhotoAngle) => void;
  busy: boolean;
  isLocked: boolean;
  mediaItems: ProductMediaControllerFindForManagement200DataItem[];
  isMediaError: boolean;
  onUpload: (file: File) => void;
  onUpdatePhoto: (action: 'cover' | 'delete', id: string) => void;
}) {
  return (
    <section className="border-rewear-border bg-rewear-surface space-y-5 rounded-[8px] border p-6">
      <div className="space-y-1">
        <h2 className="text-rewear-text text-lg font-semibold">Photos</h2>
        <p className="text-rewear-muted text-sm">
          {!productId
            ? 'Save the draft before uploading photos.'
            : 'Upload at least 3 photos including FRONT, BACK, and LABEL angles before submitting for review.'}
        </p>
      </div>

      {productId && (
        <>
          <div className="bg-rewear-soft/60 border-rewear-border flex flex-col gap-4 rounded-[8px] border p-4 sm:flex-row sm:items-end">
            <label className="text-rewear-text block text-sm font-semibold sm:w-52">
              Photo angle
              <Select
                value={angle}
                disabled={busy || isLocked}
                icon={<Camera size={15} aria-hidden="true" />}
                wrapperClassName="mt-1.5"
                className="rounded-[8px]"
                onChange={(event) => setAngle(event.target.value as PhotoAngle)}
              >
                {PHOTO_ANGLES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </Select>
            </label>

            <label className="border-rewear-border bg-rewear-surface text-rewear-text hover:bg-rewear-soft inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[8px] border px-4 text-sm font-semibold transition">
              <Upload size={16} aria-hidden="true" />
              <span>Choose image</span>
              <input
                aria-label="Upload photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={busy || isLocked}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onUpload(file);
                  event.currentTarget.value = '';
                }}
                className="sr-only"
              />
            </label>
          </div>

          {isMediaError && (
            <p role="alert" className="text-sm font-medium text-[#BA1A1A]">
              Could not load photos.
            </p>
          )}

          {mediaItems.length > 0 && (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {mediaItems.map((item) => (
                <li
                  key={item.id}
                  className="border-rewear-border bg-rewear-surface flex flex-col overflow-hidden rounded-[8px] border"
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-rewear-soft relative aspect-[4/5] w-full overflow-hidden"
                  >
                    <ProductPhoto
                      url={item.url}
                      title={item.angle ?? 'Listing photo'}
                      sizes="200px"
                    />
                  </a>
                  <div className="flex flex-1 flex-col justify-between gap-2 p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-rewear-text font-semibold">
                        {item.angle ?? 'PHOTO'}
                      </span>
                      {item.role === 'COVER' && (
                        <span className="bg-rewear-accent text-rewear-text rounded px-1.5 py-0.5 font-semibold">
                          Cover
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {item.role !== 'COVER' ? (
                        <button
                          type="button"
                          disabled={busy || isLocked}
                          onClick={() => onUpdatePhoto('cover', item.id)}
                          className="text-rewear-text cursor-pointer font-semibold underline disabled:opacity-50"
                        >
                          Set cover
                        </button>
                      ) : (
                        <span className="text-rewear-muted">Main photo</span>
                      )}
                      <button
                        type="button"
                        disabled={busy || isLocked}
                        onClick={() => onUpdatePhoto('delete', item.id)}
                        className="cursor-pointer font-semibold text-[#BA1A1A] underline disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
