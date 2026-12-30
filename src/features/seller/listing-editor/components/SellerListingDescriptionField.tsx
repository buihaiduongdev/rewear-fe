'use client';

import { cn } from 'cn';
import { Loader2, Sparkles } from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';

import type { ListingFormValues } from '../utils/listing-form';

export function SellerListingDescriptionField({
  fieldClassName,
  register,
  aiNotes,
  onAiNotesChange,
  aiSuggesting,
  aiError,
  busy,
  isLocked,
  canSuggestAi = true,
  error,
  onSuggest,
}: {
  fieldClassName: string;
  register: UseFormRegister<ListingFormValues>;
  aiNotes: string;
  onAiNotesChange: (value: string) => void;
  aiSuggesting: boolean;
  aiError: string;
  busy: boolean;
  isLocked: boolean;
  canSuggestAi?: boolean;
  error?: string;
  onSuggest: () => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="listing-description"
          className="text-rewear-text text-sm font-semibold"
        >
          Description
        </label>
        {canSuggestAi && (
          <button
            type="button"
            disabled={busy || aiSuggesting || isLocked}
            onClick={onSuggest}
            className="border-rewear-border bg-rewear-surface text-rewear-text hover:bg-rewear-soft inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[8px] border px-3.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {aiSuggesting ? (
              <>
                <Loader2
                  size={14}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Generating with AI…
              </>
            ) : (
              <>
                <Sparkles size={14} aria-hidden="true" />
                Suggest description with AI
              </>
            )}
          </button>
        )}
      </div>

      <textarea
        id="listing-description"
        rows={5}
        maxLength={5000}
        disabled={isLocked}
        aria-invalid={Boolean(error)}
        {...register('description')}
        placeholder="Describe fabric feel, fit, wear history, and any visible flaws..."
        className={cn(
          fieldClassName,
          'mt-0 min-h-32 resize-y',
          error && 'border-destructive focus:border-destructive',
        )}
      />
      {error && (
        <p role="alert" className="text-destructive text-xs font-medium">
          {error}
        </p>
      )}

      {canSuggestAi && (
        <div className="bg-rewear-soft/60 border-rewear-border flex flex-col gap-2 rounded-[8px] border p-3 sm:flex-row sm:items-center">
          <label
            htmlFor="ai-notes"
            className="text-rewear-muted shrink-0 text-xs font-semibold"
          >
            AI notes (optional)
          </label>
          <input
            id="ai-notes"
            type="text"
            value={aiNotes}
            maxLength={1000}
            disabled={isLocked || aiSuggesting}
            onChange={(event) => onAiNotesChange(event.target.value)}
            placeholder="Extra hints for AI (e.g., worn twice, light pilling near cuff)"
            className="border-rewear-border bg-rewear-surface text-rewear-text placeholder:text-rewear-muted min-h-9 w-full rounded-[8px] border px-3 text-xs outline-none"
          />
        </div>
      )}

      {aiError && (
        <p
          role="alert"
          className="rounded-[8px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#BA1A1A]"
        >
          {aiError}
        </p>
      )}
    </div>
  );
}
