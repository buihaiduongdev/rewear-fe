'use client';

export function PickupOnboardingStepper({ isReady }: { isReady: boolean }) {
  return (
    <div className="mx-auto max-w-[720px] py-2">
      <div className="flex items-center">
        <div className="flex flex-col items-center">
          <div className="bg-rewear-text flex size-4 items-center justify-center rounded-full" />
          <span className="text-rewear-text mt-2 text-xs font-semibold whitespace-nowrap">
            Shop details
          </span>
        </div>

        <div className="bg-rewear-text mx-2 h-0.5 flex-1" />

        <div className="flex flex-col items-center">
          <div
            className={
              isReady
                ? 'bg-rewear-text flex size-4 items-center justify-center rounded-full'
                : 'border-rewear-text bg-rewear-accent flex size-4 items-center justify-center rounded-full border-2'
            }
          />
          <span className="text-rewear-text mt-2 text-xs font-semibold whitespace-nowrap">
            Pickup address
          </span>
        </div>

        <div
          className={
            isReady
              ? 'bg-rewear-text mx-2 h-0.5 flex-1'
              : 'bg-rewear-border mx-2 h-0.5 flex-1'
          }
        />

        <div className="flex flex-col items-center">
          <div
            className={
              isReady
                ? 'border-rewear-text bg-rewear-accent flex size-4 items-center justify-center rounded-full border-2'
                : 'border-rewear-border bg-rewear-surface flex size-4 items-center justify-center rounded-full border'
            }
          />
          <span
            className={
              isReady
                ? 'text-rewear-text mt-2 text-xs font-semibold whitespace-nowrap'
                : 'text-rewear-muted mt-2 text-xs whitespace-nowrap'
            }
          >
            Pickup saved
          </span>
        </div>
      </div>
    </div>
  );
}
