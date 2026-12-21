'use client';

import { Send } from 'lucide-react';

export function MessageComposer({
  text,
  isSending,
  canSend,
  onTextChange,
  onSubmit,
}: {
  text: string;
  isSending: boolean;
  canSend: boolean;
  onTextChange: (value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="border-rewear-border shrink-0 border-t px-5 py-3.5"
    >
      <div className="flex gap-3">
        <label className="sr-only" htmlFor="message-text">
          Message
        </label>
        <input
          id="message-text"
          disabled={isSending}
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          maxLength={4000}
          placeholder="Write a message…"
          className="bg-rewear-soft min-h-12 min-w-0 flex-1 px-4 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="bg-rewear-text inline-flex min-h-12 items-center gap-2 px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Send size={15} aria-hidden="true" />
          Send
        </button>
      </div>
    </form>
  );
}
