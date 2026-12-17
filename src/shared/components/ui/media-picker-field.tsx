'use client';

import { useEffect, useMemo } from 'react';

import { Film, Info, Upload, X } from 'lucide-react';

export interface SavedMediaAttachment {
  id: string;
  url: string;
  mimeType?: string;
}

export interface MediaPickerFieldProps {
  id: string;
  label: string;
  accept?: string;
  multiple?: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
  append?: boolean;
  onRemoveFile?: (index: number) => void;
  savedAttachments?: SavedMediaAttachment[];
  onRemoveSaved?: (id: string) => void;
  hint?: string;
  buttonLabel?: string;
  labelClassName?: string;
}

export function MediaPickerField({
  id,
  label,
  accept = 'image/jpeg,image/png,image/webp,video/mp4,video/webm',
  multiple = true,
  files,
  onFilesChange,
  append = false,
  onRemoveFile,
  savedAttachments = [],
  onRemoveSaved,
  hint,
  buttonLabel = 'Choose photos or video',
  labelClassName = 'text-sm font-medium',
}: MediaPickerFieldProps) {
  const previews = useMemo(
    () =>
      files.map((file) => ({
        name: file.name,
        isImage: file.type.startsWith('image/'),
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      })),
    [files],
  );

  useEffect(() => {
    return () => {
      for (const item of previews) {
        if (item.url) URL.revokeObjectURL(item.url);
      }
    };
  }, [previews]);

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <input
        id={id}
        type="file"
        multiple={multiple}
        accept={accept}
        onChange={(e) => {
          onFilesChange(Array.from(e.target.files ?? []));
          if (append) {
            e.currentTarget.value = '';
          }
        }}
        className="sr-only"
      />
      <div className="flex items-center gap-2">
        <label
          htmlFor={id}
          className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 border px-4 text-sm font-semibold transition"
        >
          <Upload size={14} aria-hidden="true" />
          {files.length > 0
            ? `${files.length} ${files.length === 1 ? 'file' : 'files'} selected`
            : buttonLabel}
        </label>
        {hint && (
          <span className="group relative inline-flex items-center">
            <button
              type="button"
              aria-label={hint}
              className="text-rewear-muted hover:text-rewear-text inline-flex size-8 items-center justify-center rounded-full transition"
            >
              <Info size={15} aria-hidden="true" />
            </button>
            <span
              role="tooltip"
              className="bg-rewear-text pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 hidden w-56 -translate-x-1/2 rounded px-2.5 py-1.5 text-xs leading-snug text-white shadow-md group-focus-within:block group-hover:block"
            >
              {hint}
            </span>
          </span>
        )}
      </div>
      {(savedAttachments.length > 0 || previews.length > 0) && (
        <div className="flex flex-wrap gap-2 pt-1">
          {savedAttachments.map((item, idx) =>
            !item.mimeType || item.mimeType.startsWith('image/') ? (
              <div
                key={item.id}
                className="border-rewear-border relative size-16 overflow-hidden border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={`Saved attachment ${idx + 1}`}
                  className="size-full object-cover"
                />
                {onRemoveSaved && (
                  <button
                    type="button"
                    onClick={() => onRemoveSaved(item.id)}
                    aria-label={`Remove saved attachment ${idx + 1}`}
                    className="bg-rewear-text/80 absolute top-0.5 right-0.5 flex size-5 items-center justify-center text-white"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div
                key={item.id}
                className="border-rewear-border bg-rewear-soft text-rewear-muted flex h-16 items-center gap-1.5 border px-2.5 text-xs"
              >
                <Film size={14} aria-hidden="true" />
                <span className="max-w-28 truncate">
                  Saved video {idx + 1}
                </span>
                {onRemoveSaved && (
                  <button
                    type="button"
                    onClick={() => onRemoveSaved(item.id)}
                    aria-label={`Remove saved attachment ${idx + 1}`}
                    className="text-rewear-text hover:opacity-70"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            ),
          )}
          {previews.map((item, idx) =>
            item.isImage && item.url ? (
              <div
                key={`${item.name}-${idx}`}
                className="border-rewear-border relative size-16 overflow-hidden border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.name}
                  className="size-full object-cover"
                />
                {onRemoveFile && (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(idx)}
                    aria-label={`Remove ${item.name}`}
                    className="bg-rewear-text/80 absolute top-0.5 right-0.5 flex size-5 items-center justify-center text-white"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : (
              <div
                key={`${item.name}-${idx}`}
                className="border-rewear-border bg-rewear-soft text-rewear-muted flex h-16 items-center gap-1.5 border px-2.5 text-xs"
              >
                <Film size={14} aria-hidden="true" />
                <span className="max-w-28 truncate">{item.name}</span>
                {onRemoveFile && (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(idx)}
                    aria-label={`Remove ${item.name}`}
                    className="text-rewear-text hover:opacity-70"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
