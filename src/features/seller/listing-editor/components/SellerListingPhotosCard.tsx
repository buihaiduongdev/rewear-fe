'use client';

import type {
  ProductMediaControllerConfirmUploadBodyAngle,
  ProductMediaControllerFindForManagement200DataItem,
} from '@/shared/api/models';
import { ProductPhoto } from '@/shared/components/marketplace/ProductPhoto';
import { Plus, Upload } from 'lucide-react';

type PhotoAngle = NonNullable<ProductMediaControllerConfirmUploadBodyAngle>;

const PHOTO_SLOTS: readonly {
  angle: PhotoAngle;
  label: string;
  required?: boolean;
}[] = [
  { angle: 'FRONT', label: 'Front', required: true },
  { angle: 'BACK', label: 'Back', required: true },
  { angle: 'LABEL', label: 'Label / Tag' },
  { angle: 'DETAIL', label: 'Detail' },
  { angle: 'DEFECT', label: 'Defect' },
];

export function SellerListingPhotosCard({
  productId,
  busy,
  isLocked,
  mediaItems,
  isMediaError,
  error,
  onUpload,
  onUpdatePhoto,
}: {
  productId: string;
  busy: boolean;
  isLocked: boolean;
  mediaItems: ProductMediaControllerFindForManagement200DataItem[];
  isMediaError: boolean;
  error?: string;
  onUpload: (file: File, angle: PhotoAngle) => void;
  onUpdatePhoto: (action: 'cover' | 'delete', id: string) => void;
}) {
  const claimedIds = new Set<string>();
  const primaryByAngle = new Map<
    PhotoAngle,
    ProductMediaControllerFindForManagement200DataItem
  >();
  for (const slot of PHOTO_SLOTS) {
    const match = mediaItems.find(
      (item) => item.angle === slot.angle && !claimedIds.has(item.id),
    );
    if (match) {
      primaryByAngle.set(slot.angle, match);
      claimedIds.add(match.id);
    }
  }
  const extraItems = mediaItems.filter((item) => !claimedIds.has(item.id));

  return (
    <section className="border-rewear-border bg-rewear-surface space-y-5 rounded-[8px] border p-6">
      <div className="space-y-1">
        <h2 className="text-rewear-text text-lg font-semibold">Photos</h2>
        {!productId ? (
          <p className="text-rewear-muted text-sm">
            Save the draft before uploading photos.
          </p>
        ) : error ? (
          <p role="alert" className="text-destructive text-sm font-medium">
            {error}
          </p>
        ) : (
          <p className="text-rewear-muted text-sm">
            Click a slot to upload. At least 3 photos (including Front, Back,
            and a Cover image) are required to submit.
          </p>
        )}
      </div>

      {productId && (
        <>
          {isMediaError && (
            <p role="alert" className="text-sm font-medium text-[#BA1A1A]">
              Could not load photos.
            </p>
          )}

          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {PHOTO_SLOTS.map((slot) => {
              const item = primaryByAngle.get(slot.angle);
              if (item) {
                return (
                  <li
                    key={slot.angle}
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
                        title={slot.label}
                        sizes="200px"
                      />
                    </a>
                    <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-rewear-text truncate font-semibold">
                          {slot.label}
                        </span>
                        {item.role === 'COVER' && (
                          <span className="bg-rewear-accent text-rewear-text shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold">
                            Cover
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-0.5">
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
                          <span className="text-rewear-muted">Main</span>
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
                );
              }
              const needsMorePhotos =
                Boolean(error) &&
                primaryByAngle.has('FRONT') &&
                primaryByAngle.has('BACK') &&
                mediaItems.length < 3;
              const isSlotError =
                Boolean(error) && (Boolean(slot.required) || needsMorePhotos);
              return (
                <li key={slot.angle}>
                  <label
                    className={`flex aspect-[4/5] h-full w-full flex-col items-center justify-center gap-2 rounded-[8px] border border-dashed p-3 text-center transition ${
                      busy || isLocked
                        ? 'cursor-not-allowed opacity-50'
                        : 'cursor-pointer'
                    } ${
                      isSlotError
                        ? 'border-destructive bg-destructive/5 hover:bg-destructive/10'
                        : 'border-rewear-border bg-rewear-soft/40 hover:bg-rewear-soft'
                    }`}
                  >
                    <Upload
                      size={18}
                      aria-hidden="true"
                      className={
                        isSlotError ? 'text-destructive' : 'text-rewear-muted'
                      }
                    />
                    <span
                      className={`text-xs font-semibold ${
                        isSlotError ? 'text-destructive' : 'text-rewear-text'
                      }`}
                    >
                      {slot.label}
                      {slot.required && (
                        <span className="text-destructive ml-0.5">*</span>
                      )}
                    </span>
                    <span
                      className={`text-[11px] ${
                        isSlotError
                          ? 'text-destructive/80'
                          : 'text-rewear-muted'
                      }`}
                    >
                      Click to upload
                    </span>
                    <input
                      aria-label={`Upload ${slot.label} photo`}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy || isLocked}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) onUpload(file, slot.angle);
                        event.currentTarget.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                </li>
              );
            })}
          </ul>

          {(extraItems.length > 0 || mediaItems.length >= 3) && (
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-rewear-muted text-xs font-semibold uppercase">
                  Additional detail photos
                </p>
                <label
                  className={`border-rewear-border hover:bg-rewear-soft inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border px-3 text-xs font-semibold transition ${
                    busy || isLocked
                      ? 'cursor-not-allowed opacity-50'
                      : 'cursor-pointer'
                  }`}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add extra photo</span>
                  <input
                    aria-label="Upload extra detail photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={busy || isLocked}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) onUpload(file, 'DETAIL');
                      event.currentTarget.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              {extraItems.length > 0 && (
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                  {extraItems.map((item) => (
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
                      <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 text-xs">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-rewear-text truncate font-semibold">
                            {item.angle ?? 'DETAIL'}
                          </span>
                          {item.role === 'COVER' && (
                            <span className="bg-rewear-accent text-rewear-text shrink-0 rounded px-1.5 py-0.5 text-[11px] font-semibold">
                              Cover
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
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
                            <span className="text-rewear-muted">Main</span>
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
            </div>
          )}
        </>
      )}
    </section>
  );
}
