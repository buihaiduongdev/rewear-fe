'use client';

import { Loader2, Sparkles } from 'lucide-react';

export function SellerListingDescriptionField({
  fieldClassName,
  descriptionValue,
  onDescriptionChange,
  aiNotes,
  onAiNotesChange,
  aiSuggesting,
  aiModel,
  aiError,
  busy,
  isLocked,
  onSuggest,
}: {
  fieldClassName: string;
  descriptionValue: string;
  onDescriptionChange: (value: string) => void;
  aiNotes: string;
  onAiNotesChange: (value: string) => void;
  aiSuggesting: boolean;
  aiModel: string;
  aiError: string;
  busy: boolean;
  isLocked: boolean;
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
      </div>

      <textarea
        id="listing-description"
        name="description"
        rows={5}
        maxLength={5000}
        disabled={isLocked}
        value={descriptionValue}
        onChange={(event) => onDescriptionChange(event.target.value)}
        placeholder="Describe fabric feel, fit, wear history, and any visible flaws..."
        className={`${fieldClassName} mt-0 min-h-32 resize-y`}
      />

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
          placeholder="Extra hints for Gemini AI (e.g., worn twice, light pilling near cuff)"
          className="border-rewear-border bg-rewear-surface text-rewear-text placeholder:text-rewear-muted min-h-9 w-full rounded-[8px] border px-3 text-xs outline-none"
        />
      </div>

      {aiModel && !aiError && (
        <p className="text-rewear-muted text-xs">
          Drafted with Gemini AI ({aiModel}). Review and adjust before saving.
        </p>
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
