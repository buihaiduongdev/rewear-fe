'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Badge } from '@/shared/components/ui/badge';
import { Select } from '@/shared/components/ui/select';
import { cn } from 'cn';
import { ArrowLeft, CheckCircle2, Info, Tag } from 'lucide-react';

import { useSellerListingEditorView } from '../hooks/use-seller-listing-editor-view';
import { SellerListingDescriptionField } from './SellerListingDescriptionField';
import { SellerListingPhotosCard } from './SellerListingPhotosCard';
import { SellerListingSpecsFieldsets } from './SellerListingSpecsFieldsets';
import { SellerListingStatusBanners } from './SellerListingStatusBanners';

const STATUS_BADGE_MAP: Record<
  string,
  {
    label: string;
    variant: 'secondary' | 'warning' | 'success' | 'outline' | 'destructive';
  }
> = {
  DRAFT: { label: 'Draft', variant: 'secondary' },
  PENDING_REVIEW: { label: 'In review', variant: 'warning' },
  ACTIVE: { label: 'Active', variant: 'success' },
  INACTIVE: { label: 'Inactive', variant: 'outline' },
  HELD: { label: 'Held', variant: 'outline' },
  SOLD: { label: 'Sold', variant: 'secondary' },
  SUSPENDED: { label: 'Suspended', variant: 'destructive' },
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

export function SellerListingEditorPage({
  shopId,
  canSuggestAi = true,
}: {
  shopId: string;
  canSuggestAi?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<
    'basic' | 'details' | 'specs' | 'photos'
  >('basic');
  const {
    productId,
    busy,
    message,
    error,
    errors,
    photoError,
    aiSuggesting,
    aiError,
    product,
    categories,
    media,
    cancelSubmission,
    upload,
    updatePhoto,
    register,
    applyPackagePreset,
    currentStatus,
    isPublished,
    isPendingReview,
    canSubmit,
    isLocked,
    activeCategories,
    mediaItems,
    moderationReason,
    aiNotes,
    setAiNotes,
    handleSuggestDescription,
    handleSaveDraft,
    handleSubmitForReview,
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/selling?tab=products"
            className="text-rewear-muted hover:text-rewear-text inline-flex items-center gap-1.5 text-sm font-semibold transition"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to products
          </Link>
          <h1 className="text-[28px] leading-[36px] font-semibold tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">
            {productId ? 'Edit listing' : 'Create listing'}
          </h1>
        </div>
        {statusBadge &&
          (() => {
            const statusTooltip = isLocked
              ? `This listing is currently ${statusBadge.label} and cannot be edited right now.`
              : isPublished
                ? 'Saving changes moves this listing to Draft. Submit the updated draft for review to publish it again.'
                : '';
            return (
              <span className="inline-flex items-center gap-1.5 sm:pb-1.5">
                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                {statusTooltip && (
                  <span
                    role="note"
                    tabIndex={0}
                    aria-label={statusTooltip}
                    className="group relative inline-flex cursor-help items-center outline-none"
                  >
                    <Info
                      size={16}
                      aria-hidden="true"
                      className="text-rewear-muted group-hover:text-rewear-text group-focus-visible:text-rewear-text transition-colors"
                    />
                    <span className="border-rewear-border bg-rewear-surface text-rewear-text pointer-events-none invisible absolute top-full right-0 z-30 mt-2 w-64 rounded-[8px] border p-2.5 text-xs leading-5 opacity-0 shadow-sm group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100">
                      {statusTooltip}
                    </span>
                  </span>
                )}
              </span>
            );
          })()}
      </div>

      <SellerListingStatusBanners
        moderationReason={moderationReason}
        error={error}
        message={message}
      />

      {/* Editor Tabs */}
      <div
        role="tablist"
        aria-label="Listing editor sections"
        className="border-rewear-border flex flex-wrap items-center gap-6 border-b"
      >
        {(
          [
            {
              key: 'basic',
              label: 'Basic info',
              hasError: Boolean(
                errors.title ||
                errors.categoryId ||
                errors.condition ||
                errors.price,
              ),
            },
            {
              key: 'details',
              label: 'Details & description',
              hasError: Boolean(
                errors.description ||
                errors.size ||
                errors.brand ||
                errors.color,
              ),
            },
            {
              key: 'specs',
              label: 'Measurements & shipping',
              hasError: Boolean(
                errors.weightGrams ||
                errors.chest ||
                errors.waist ||
                errors.hip ||
                errors.length ||
                errors.shoulder ||
                errors.sleeve ||
                errors.inseam,
              ),
            },
            {
              key: 'photos',
              label: `Photos (${mediaItems.length})`,
              hasError: Boolean(photoError),
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`-mb-px inline-flex cursor-pointer items-center gap-1.5 border-b-2 pb-3 text-sm font-semibold transition ${
              tab.hasError
                ? activeTab === tab.key
                  ? 'border-destructive text-destructive'
                  : 'text-destructive hover:text-destructive border-transparent'
                : activeTab === tab.key
                  ? 'border-rewear-text text-rewear-text'
                  : 'text-rewear-muted hover:text-rewear-text border-transparent'
            }`}
          >
            <span>{tab.label}</span>
            {tab.hasError && (
              <span
                aria-label="Has validation errors"
                className="bg-destructive size-1.5 rounded-full"
              />
            )}
          </button>
        ))}
      </div>

      {/* Listing Form */}
      <form
        id="listing-editor-form"
        onSubmit={handleSaveDraft}
        noValidate
        className={activeTab === 'photos' ? 'hidden' : 'space-y-6'}
      >
        <section
          className={
            activeTab === 'basic'
              ? 'border-rewear-border bg-rewear-surface space-y-5 rounded-[8px] border p-6'
              : 'hidden'
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-rewear-text block text-sm font-semibold sm:col-span-2">
              Title
              <input
                maxLength={150}
                disabled={isLocked}
                aria-invalid={Boolean(errors.title)}
                {...register('title')}
                placeholder="e.g., Uniqlo U wool blend tailored coat"
                className={cn(
                  FIELD_CLASS_NAME,
                  errors.title && 'border-destructive focus:border-destructive',
                )}
              />
              {errors.title?.message && (
                <span
                  role="alert"
                  className="text-destructive mt-1 block text-xs font-medium"
                >
                  {errors.title.message}
                </span>
              )}
            </label>

            <label className="text-rewear-text block text-sm font-semibold">
              Category
              <Select
                disabled={isLocked}
                required
                aria-invalid={Boolean(errors.categoryId)}
                icon={<Tag size={15} aria-hidden="true" />}
                wrapperClassName="mt-1.5"
                className={cn(
                  'rounded-[8px]',
                  errors.categoryId &&
                    'border-destructive focus-visible:border-destructive',
                )}
                {...register('categoryId')}
              >
                <option value="">Select category</option>
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              {errors.categoryId?.message && (
                <span
                  role="alert"
                  className="text-destructive mt-1 block text-xs font-medium"
                >
                  {errors.categoryId.message}
                </span>
              )}
            </label>

            <label className="text-rewear-text block text-sm font-semibold">
              Condition
              <Select
                disabled={isLocked}
                aria-invalid={Boolean(errors.condition)}
                icon={<CheckCircle2 size={15} aria-hidden="true" />}
                wrapperClassName="mt-1.5"
                className={cn(
                  'rounded-[8px]',
                  errors.condition &&
                    'border-destructive focus-visible:border-destructive',
                )}
                {...register('condition')}
              >
                <option value="">Select condition</option>
                <option value="PRISTINE">Like new</option>
                <option value="EXCELLENT">Very good</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
              </Select>
              {errors.condition?.message && (
                <span
                  role="alert"
                  className="text-destructive mt-1 block text-xs font-medium"
                >
                  {errors.condition.message}
                </span>
              )}
            </label>

            <label className="text-rewear-text block text-sm font-semibold">
              Price (VND)
              <input
                type="number"
                min="0"
                step="1"
                disabled={isLocked}
                aria-invalid={Boolean(errors.price)}
                {...register('price')}
                placeholder="350000"
                className={cn(
                  FIELD_CLASS_NAME,
                  'tabular-nums',
                  errors.price && 'border-destructive focus:border-destructive',
                )}
              />
              {errors.price?.message && (
                <span
                  role="alert"
                  className="text-destructive mt-1 block text-xs font-medium"
                >
                  {errors.price.message}
                </span>
              )}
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
        </section>

        <section
          className={
            activeTab === 'details'
              ? 'border-rewear-border bg-rewear-surface space-y-5 rounded-[8px] border p-6'
              : 'hidden'
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            {ATTRIBUTE_FIELDS.map(({ name, label, placeholder }) => {
              const fieldError = errors[name]?.message;
              return (
                <label
                  className="text-rewear-text block text-sm font-semibold"
                  key={name}
                >
                  {label}
                  <input
                    disabled={isLocked}
                    aria-invalid={Boolean(fieldError)}
                    placeholder={placeholder}
                    {...register(name)}
                    className={cn(
                      FIELD_CLASS_NAME,
                      fieldError &&
                        'border-destructive focus:border-destructive',
                    )}
                  />
                  {fieldError && (
                    <span
                      role="alert"
                      className="text-destructive mt-1 block text-xs font-medium"
                    >
                      {fieldError}
                    </span>
                  )}
                </label>
              );
            })}
          </div>

          <SellerListingDescriptionField
            fieldClassName={FIELD_CLASS_NAME}
            register={register}
            aiNotes={aiNotes}
            onAiNotesChange={setAiNotes}
            aiSuggesting={aiSuggesting}
            aiError={aiError}
            busy={busy}
            isLocked={isLocked}
            canSuggestAi={canSuggestAi}
            error={errors.description?.message}
            onSuggest={() => void handleSuggestDescription()}
          />
        </section>

        <div className={activeTab === 'specs' ? 'block' : 'hidden'}>
          <SellerListingSpecsFieldsets
            register={register}
            errors={errors}
            isLocked={isLocked}
            fieldClassName={FIELD_CLASS_NAME}
            onApplyPackagePreset={applyPackagePreset}
          />
        </div>
      </form>

      <div className={activeTab === 'photos' ? 'block' : 'hidden'}>
        <SellerListingPhotosCard
          productId={productId}
          busy={busy}
          isLocked={isLocked}
          mediaItems={mediaItems}
          isMediaError={media.isError}
          error={photoError}
          onUpload={(file, nextAngle) => void upload(file, nextAngle)}
          onUpdatePhoto={(action, id) => void updatePhoto(action, id)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          form="listing-editor-form"
          disabled={busy || isLocked}
          className="bg-rewear-accent text-rewear-text hover:bg-rewear-accent/90 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[8px] px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPublished ? 'Save as draft' : 'Save draft'}
        </button>
        {canSubmit && (
          <button
            type="button"
            disabled={busy || isLocked}
            onClick={handleSubmitForReview}
            className="border-rewear-border bg-rewear-surface text-rewear-text hover:bg-rewear-soft inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[8px] border px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit for review
          </button>
        )}
        {isPendingReview && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void cancelSubmission()}
            className="border-destructive/40 text-destructive hover:bg-destructive/5 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[8px] border px-6 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel submission
          </button>
        )}
      </div>
    </div>
  );
}
