'use client';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Select } from '@/shared/components/ui/select';
import { AlertCircle, Package } from 'lucide-react';

import type { OrderIssueInput } from '../api/order-issue.api';
import { useReportIssueDialog } from '../hooks/use-report-issue-dialog';

const EVIDENCE_TAG_OPTIONS = [
  ['ISSUE', 'The item or issue'],
  ['PARCEL', 'The parcel'],
  ['LABEL', 'Shipping label'],
  ['RECEIVED_ITEMS', 'All received items'],
  ['DAMAGE', 'Damage'],
  ['PACKING', 'Packaging'],
  ['UNBOX', 'Unboxing'],
] as const;

export function ReportIssueDialog({
  items,
  report,
  pending,
  error,
}: {
  items: { id: string; title: string }[];
  report: (input: OrderIssueInput, onSuccess: () => void) => void;
  pending: boolean;
  error: unknown;
}) {
  const {
    open,
    setOpen,
    openDialog,
    register,
    files,
    tags,
    setFiles,
    toggleTag,
    displayError,
    isSubmitDisabled,
    handleSubmit,
  } = useReportIssueDialog({ items, report, pending, error });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        type="button"
        className="border-rewear-border hover:bg-rewear-soft hover:border-rewear-text/40 min-h-12 w-full cursor-pointer border font-semibold transition-colors"
        onClick={openDialog}
      >
        Report an issue
      </button>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogTitle>Report an issue</DialogTitle>
        <DialogDescription>
          Tell us what happened and attach photos or video as evidence.
        </DialogDescription>
        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          <label className="grid gap-1">
            Item
            <Select
              icon={<Package size={14} aria-hidden="true" />}
              className="bg-rewear-surface"
              {...register('productId')}
            >
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </Select>
          </label>
          <label className="grid gap-1">
            Issue
            <Select
              icon={<AlertCircle size={14} aria-hidden="true" />}
              className="bg-rewear-surface"
              {...register('kind')}
            >
              <option value="NOT_AS_DESCRIBED">Not as described</option>
              <option value="WRONG_ITEM">Wrong item</option>
              <option value="MISSING_ITEM">Missing item</option>
              <option value="TRANSIT_DAMAGE">Damaged in transit</option>
            </Select>
          </label>
          <label className="grid gap-1">
            Description
            <textarea
              className="border-rewear-border min-h-24 border p-2"
              maxLength={2000}
              {...register('description')}
            />
          </label>
          <label className="grid gap-1">
            Evidence
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            />
          </label>
          {files.length > 0 && (
            <fieldset className="space-y-2">
              <legend>What do these files show?</legend>
              <p className="text-rewear-muted text-sm">
                Select all that apply to the files you attach.
              </p>
              {EVIDENCE_TAG_OPTIONS.map(([value, label]) => (
                <label
                  key={value}
                  className="mr-4 inline-flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={tags.includes(value)}
                    onChange={(event) => toggleTag(value, event.target.checked)}
                  />
                  {label}
                </label>
              ))}
            </fieldset>
          )}
          <p className="text-rewear-muted text-sm">
            Missing-item reports require parcel, label and received-items
            evidence; transit damage requires parcel, label and damage. Other
            issues require evidence of the issue.
          </p>
          {displayError && (
            <p role="alert" className="text-red-700">
              {displayError}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="bg-rewear-text min-h-12 px-4 font-semibold text-white disabled:opacity-50"
          >
            {pending ? 'Sending…' : 'Send report'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
