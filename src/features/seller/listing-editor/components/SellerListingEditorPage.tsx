'use client';

import Link from 'next/link';

import { ArrowLeft, ListChecks } from 'lucide-react';

import { useSellerListingEditorView } from '../hooks/use-seller-listing-editor-view';
import { ListingChecklistModal } from './ListingChecklistModal';
import { SellerListingDescriptionField } from './SellerListingDescriptionField';
import { SellerListingPhotosCard } from './SellerListingPhotosCard';
import { SellerListingSpecsFieldsets } from './SellerListingSpecsFieldsets';
import { SellerListingStatusBanners } from './SellerListingStatusBanners';

const STATUS_BADGE_MAP: Record<string, { label: string; className: string }> = {
  DRAFT: {
    label: 'Draft',
    className: 'border-rewear-border bg-rewear-soft text-rewear-text',
  },
  PENDING_REVIEW: {
    label: 'In review',
    className: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  ACTIVE: {
    label: 'Active',
    className: 'border-rewear-text bg-rewear-accent text-rewear-text',
  },
  INACTIVE: {
    label: 'Inactive',
    className: 'border-rewear-border bg-rewear-soft text-rewear-muted',
  },
  HELD: {
    label: 'Held',
    className: 'border-rewear-border bg-rewear-soft text-rewear-muted',
  },
  SOLD: {
    label: 'Sold',
    className: 'border-rewear-border bg-rewear-soft text-rewear-muted',
  },
  SUSPENDED: {
    label: 'Suspended',
    className: 'border-red-300 bg-red-50 text-red-800',
  },
};

const ATTRIBUTE_FIELDS = [
  { name: 'size', label: 'Size', placeholder: 'e.g., M, EU 40' },
  { name: 'brand', label: 'Brand', placeholder: 'e.g., Lemaire' },
  { name: 'color', label: 'Color', placeholder: 'e.g., Charcoal grey' },
  {
    name: 'repairs',
    label: 'Repairs',
    placeholder: 'None, or describe any alterations',
  },
] as const;

const FIELD_CLASS_NAME =
  'border-rewear-border bg-rewear-soft text-rewear-text placeholder:text-rewear-muted focus:border-rewear-text focus:bg-rewear-surface mt-1.5 block min-h-11 w-full rounded-[8px] border px-3.5 py-2.5 text-sm outline-none transition';

export function SellerListingEditorPage({ shopId }: { shopId: string }) {
  const {
    productId,
    busy,
    message,
    error,
    aiSuggesting,
    aiError,
    aiModel,
    angle,
    setAngle,
    product,
    categories,
    media,
    save,
    cancelSubmission,
    upload,
    updatePhoto,
    formRef,
    current,
    currentSyncKey,
    currentStatus,
    isPublished,
    isPendingReview,
    canSubmit,
    isLocked,
    activeCategories,
    mediaItems,
    defaultTitle,
    defaultCategoryId,
    defaultCondition,
    defaultPrice,
    moderationReason,
    descriptionValue,
    setDraftDescription,
    checklistOpen,
    setChecklistOpen,
    aiNotes,
    setAiNotes,
    handleSuggestDescription,
  } = useSellerListingEditorView(shopId);

  if (!shopId) {
    return (
      <div className="border-rewear-border bg-rewear-surface max-w-2xl rounded-[8px] border p-6">
        <p className="text-rewear-text text-sm font-semibold">
          Open a shop before creating a listing.
        </p>
      </div>
    );
  }

  if (productId && product.isPending) {
    return (
      <div
        role="status"
        className="border-rewear-border bg-rewear-soft/40 flex h-56 max-w-4xl items-center justify-center rounded-[8px] border"
      >
        <span className="text-rewear-muted text-sm">Loading listing…</span>
      </div>
    );
  }

  if (productId && product.isError) {
    return (
      <div
        role="alert"
        className="border-rewear-border bg-rewear-surface flex max-w-2xl flex-col items-start gap-3 rounded-[8px] border p-6"
      >
        <p className="text-rewear-text text-sm font-semibold">
          Could not load listing.
        </p>
        <button
          type="button"
          onClick={() => void product.refetch()}
          className="border-rewear-border text-rewear-text hover:bg-rewear-soft min-h-11 rounded-[8px] border px-4 text-sm font-semibold transition"
        >
          Retry
        </button>
      </div>
    );
  }

  const statusBadge = currentStatus ? STATUS_BADGE_MAP[currentStatus] : null;

  return (
    <div className="max-w-4xl space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/selling?tab=products"
            className="text-rewear-muted hover:text-rewear-text inline-flex items-center gap-1.5 text-sm font-semibold transition"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to products
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
              {productId ? 'Edit listing' : 'Create listing'}
            </h1>
            {statusBadge && (
              <span
                className={`inline-flex items-center rounded-[8px] border px-2.5 py-1 text-xs font-semibold ${statusBadge.className}`}
              >
                {statusBadge.label}
              </span>
            )}
          </div>
          <p className="text-rewear-muted text-sm">
            Describe one unique pre-owned piece accurately, upload clear photos,
            then submit for content review.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setChecklistOpen(true)}
          className="border-rewear-border text-rewear-text hover:bg-rewear-soft inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[8px] border px-4 text-sm font-semibold transition"
        >
          <ListChecks size={16} aria-hidden="true" />
          Listing checklist
        </button>
      </div>

      <SellerListingStatusBanners
        isPublished={isPublished}
        currentStatus={currentStatus}
        statusLabel={statusBadge?.label}
        moderationReason={moderationReason}
        isPendingReview={isPendingReview}
        isLocked={isLocked}
        busy={busy}
        error={error}
        message={message}
        onCancelSubmission={() => void cancelSubmission()}
      />

      {/* Listing Form */}
      <form
        ref={formRef}
        key={currentSyncKey}
        onSubmit={(event) => {
          event.preventDefault();
          void save(event.currentTarget, false);
        }}
        className="space-y-6"
      >
        <section className="border-rewear-border bg-rewear-surface space-y-5 rounded-[8px] border p-6">
          <h2 className="text-rewear-text text-lg font-semibold">
            Item details
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-rewear-text block text-sm font-semibold sm:col-span-2">
              Title
              <input
                name="title"
                defaultValue={defaultTitle}
                maxLength={150}
                disabled={isLocked}
                placeholder="e.g., Uniqlo U wool blend tailored coat"
                className={FIELD_CLASS_NAME}
              />
            </label>

            <label className="text-rewear-text block text-sm font-semibold">
              Category
              <select
                key={String(categories.isPending)}
                name="categoryId"
                defaultValue={defaultCategoryId}
                disabled={isLocked}
                required
                className={FIELD_CLASS_NAME}
              >
                <option value="">Select category</option>
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-rewear-text block text-sm font-semibold">
              Condition
              <select
                name="condition"
                defaultValue={defaultCondition}
                disabled={isLocked}
                className={FIELD_CLASS_NAME}
              >
                <option value="">Select condition</option>
                <option value="PRISTINE">Like new</option>
                <option value="EXCELLENT">Very good</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
              </select>
            </label>
          </div>

          {categories.isError && (
            <div
              role="alert"
              className="flex items-center justify-between rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-[#BA1A1A]"
            >
              <span>Could not load categories.</span>
              <button
                type="button"
                onClick={() => void categories.refetch()}
                className="cursor-pointer font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            {ATTRIBUTE_FIELDS.map(({ name, label, placeholder }) => (
              <label
                className="text-rewear-text block text-sm font-semibold"
                key={name}
              >
                {label}
                <input
                  name={name}
                  defaultValue={current?.[name] ?? ''}
                  disabled={isLocked}
                  placeholder={placeholder}
                  className={FIELD_CLASS_NAME}
                />
              </label>
            ))}
          </div>

          <SellerListingDescriptionField
            fieldClassName={FIELD_CLASS_NAME}
            descriptionValue={descriptionValue}
            onDescriptionChange={setDraftDescription}
            aiNotes={aiNotes}
            onAiNotesChange={setAiNotes}
            aiSuggesting={aiSuggesting}
            aiModel={aiModel}
            aiError={aiError}
            busy={busy}
            isLocked={isLocked}
            onSuggest={() => void handleSuggestDescription()}
          />

          <div className="max-w-xs">
            <label className="text-rewear-text block text-sm font-semibold">
              Price (VND)
              <input
                name="price"
                type="number"
                min="0"
                step="1"
                disabled={isLocked}
                defaultValue={defaultPrice}
                placeholder="350000"
                className={`${FIELD_CLASS_NAME} font-mono tabular-nums`}
              />
            </label>
          </div>
        </section>

        <SellerListingSpecsFieldsets
          current={current}
          isLocked={isLocked}
          fieldClassName={FIELD_CLASS_NAME}
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={busy || isLocked}
            className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[8px] px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPublished ? 'Save as draft' : 'Save draft'}
          </button>
          {canSubmit && (
            <button
              type="button"
              disabled={busy || isLocked}
              onClick={(event) => {
                const form = event.currentTarget.form;
                if (form && form.reportValidity()) void save(form, true);
              }}
              className="border-rewear-border bg-rewear-surface text-rewear-text hover:bg-rewear-soft inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[8px] border px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit for review
            </button>
          )}
        </div>
      </form>

      <SellerListingPhotosCard
        productId={productId}
        angle={angle}
        setAngle={setAngle}
        busy={busy}
        isLocked={isLocked}
        fieldClassName={FIELD_CLASS_NAME}
        mediaItems={mediaItems}
        isMediaError={media.isError}
        onUpload={(file) => void upload(file)}
        onUpdatePhoto={(action, id) => void updatePhoto(action, id)}
      />

      <ListingChecklistModal
        open={checklistOpen}
        onOpenChange={setChecklistOpen}
      />
    </div>
  );
}
