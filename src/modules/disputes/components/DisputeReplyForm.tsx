'use client';

import { MediaPickerField } from '@/shared/components/ui/media-picker-field';

export interface DisputeReplyFormProps {
  idPrefix: string;
  title?: string;
  noteLabel?: string;
  placeholder: string;
  fileLabel?: string;
  value: string;
  files: File[];
  error?: string;
  pending: boolean;
  submitLabel: string;
  pendingLabel?: string;
  submitClassName?: string;
  onChangeText: (text: string) => void;
  onChangeFiles: (files: File[]) => void;
  onSubmit: () => void;
}

export function DisputeReplyForm({
  idPrefix,
  title,
  noteLabel,
  placeholder,
  fileLabel = 'Supporting photos or video (optional)',
  value,
  files,
  error,
  pending,
  submitLabel,
  pendingLabel = 'Sending…',
  submitClassName = 'bg-rewear-text text-white',
  onChangeText,
  onChangeFiles,
  onSubmit,
}: DisputeReplyFormProps) {
  return (
    <form
      className="border-rewear-border space-y-3 border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {title && <h4 className="text-sm font-semibold">{title}</h4>}
      <label className="grid gap-1 text-sm font-semibold">
        {noteLabel && <span>{noteLabel}</span>}
        <textarea
          rows={3}
          required
          maxLength={2000}
          value={value}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder={placeholder}
          className="border-rewear-border focus:border-rewear-text border p-2.5 text-sm font-normal outline-none"
        />
      </label>
      <MediaPickerField
        id={`${idPrefix}-files`}
        label={fileLabel}
        labelClassName="text-xs font-semibold"
        files={files}
        onFilesChange={onChangeFiles}
      />
      {error && (
        <p role="alert" className="text-sm text-[#BA1A1A]">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || !value.trim()}
        className={`${submitClassName} min-h-10 cursor-pointer px-5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50`}
      >
        {pending ? pendingLabel : submitLabel}
      </button>
    </form>
  );
}
