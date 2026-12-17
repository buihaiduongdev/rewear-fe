'use client';

type TabOption<T extends string> = {
  readonly key: T;
  readonly label: string;
};

export function UnderlineTabs<T extends string>({
  ariaLabel,
  tabs,
  activeTab,
  onChange,
}: {
  ariaLabel: string;
  tabs: readonly TabOption<T>[];
  activeTab: T;
  onChange: (key: T) => void;
}) {
  return (
    <div
      className="border-rewear-border flex gap-1 overflow-x-auto border-b"
      role="tablist"
      aria-label={ariaLabel}
    >
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.key}
          onClick={() => onChange(tab.key)}
          className={`min-h-11 shrink-0 cursor-pointer border-b-2 px-4 text-sm font-semibold transition-colors ${
            activeTab === tab.key
              ? 'border-rewear-text text-rewear-text'
              : 'text-rewear-muted hover:text-rewear-text border-transparent'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
