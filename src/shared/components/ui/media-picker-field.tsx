'use client';

import { useEffect, useMemo } from 'react';

import { Film, Upload, X } from 'lucide-react';

export interface MediaPickerFieldProps {
  id: string;
  label: string;
  accept?: string;
  multiple?: boolean;
  files: File[];
  onFilesChange: (files: File[]) => void;
  append?: boolean;
  onRemoveFile?: (index: number) => void;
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
      <label
        htmlFor={id}
        className="border-rewear-border hover:bg-rewear-soft inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 border px-4 text-sm font-semibold transition"
      >
        <Upload size={14} aria-hidden="true" />
        {files.length > 0
          ? `${files.length} ${files.length === 1 ? 'file' : 'files'} selected`
          : buttonLabel}
      </label>
      {hint && <p className="text-rewear-muted text-xs">{hint}</p>}
      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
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
