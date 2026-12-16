'use client';

export function ReviewReplyQuote({ reply }: { reply: string }) {
  return (
    <p className="border-rewear-text bg-rewear-soft/70 text-rewear-muted border-l-2 py-2.5 pr-3 pl-3.5 text-xs leading-5">
      {reply}
    </p>
  );
}
