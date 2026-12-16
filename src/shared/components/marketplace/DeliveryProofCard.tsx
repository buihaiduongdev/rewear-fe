'use client';

interface DeliveryProofCardProps {
  evidence?: string | null;
  className?: string;
}

export function DeliveryProofCard({
  evidence,
  className = '',
}: DeliveryProofCardProps) {
  if (!evidence) return null;
  const isImageUrl = /^https?:\/\//i.test(evidence);

  return (
    <section
      className={`border-rewear-border space-y-2 border bg-white p-4 text-xs ${className}`.trim()}
    >
      <h3 className="font-semibold">Delivery proof</h3>
      {isImageUrl ? (
        <a
          href={evidence}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-fit overflow-hidden border border-neutral-200"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={evidence}
            alt="Proof of delivery"
            className="h-32 w-48 object-cover transition-opacity hover:opacity-90"
          />
        </a>
      ) : (
        <p className="text-rewear-muted leading-5">{evidence}</p>
      )}
    </section>
  );
}
