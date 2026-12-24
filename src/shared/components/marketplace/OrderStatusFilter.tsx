'use client';

import { useState } from 'react';

export interface OrderStatusFilterGroup<T extends string> {
  key: string;
  label: string;
  value?: T;
  items: readonly (readonly [T, string])[];
}

interface OrderStatusFilterProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  groups: readonly OrderStatusFilterGroup<T>[];
  allValue?: T;
  allLabel?: string;
  ariaLabel?: string;
  className?: string;
}

/** Two-group collapsible status filter shared by Buyer and Seller order views. */
export function OrderStatusFilter<T extends string>({
  value,
  onChange,
  groups,
  allValue = 'all' as T,
  allLabel = 'All',
  ariaLabel = 'Filter orders by status',
  className = '',
}: OrderStatusFilterProps<T>) {
  const matchedGroup =
    groups.find(
      (g) =>
        (g.value !== undefined && g.value === value) ||
        g.items.some(([itemValue]) => itemValue === value),
    )?.key ?? null;
  const [manualGroup, setManualGroup] = useState<{
    forValue: T;
    group: string | null;
  } | null>(null);
  const expandedGroup =
    manualGroup?.forValue === value ? manualGroup.group : matchedGroup;

  return (
    <nav
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-2 ${className}`.trim()}
    >
      <button
        type="button"
        aria-pressed={value === allValue && expandedGroup === null}
        onClick={() => {
          setManualGroup({ forValue: allValue, group: null });
          onChange(allValue);
        }}
        className={`min-h-10 shrink-0 cursor-pointer rounded-md px-4 text-sm font-semibold transition-colors ${
          value === allValue && expandedGroup === null
            ? 'bg-rewear-text text-white'
            : 'bg-rewear-soft text-rewear-text hover:opacity-80'
        }`}
      >
        {allLabel}
      </button>

      {groups.map((group) => {
        const isOpen = expandedGroup === group.key;
        const isGroupSelected =
          group.value !== undefined
            ? value === group.value
            : isOpen;
        return (
          <div
            key={group.key}
            className="bg-rewear-soft/70 flex items-center rounded-md p-1"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-pressed={isGroupSelected}
              onClick={() => {
                if (group.value !== undefined) {
                  if (value === group.value) {
                    setManualGroup({ forValue: allValue, group: null });
                    onChange(allValue);
                  } else {
                    setManualGroup({ forValue: group.value, group: group.key });
                    onChange(group.value);
                  }
                  return;
                }
                setManualGroup({
                  forValue: value,
                  group: expandedGroup === group.key ? null : group.key,
                });
              }}
              className={`min-h-8 shrink-0 cursor-pointer rounded px-3 text-sm font-semibold transition-colors ${
                isGroupSelected
                  ? 'bg-rewear-text text-white'
                  : 'text-rewear-text hover:bg-rewear-soft'
              }`}
            >
              {group.label}
            </button>
            <div
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-columns,opacity,margin] duration-250 ease-out ${
                isOpen
                  ? 'ml-1.5 grid-cols-[1fr] opacity-100'
                  : 'pointer-events-none ml-0 grid-cols-[0fr] opacity-0'
              }`}
            >
              <div className="flex items-center gap-1.5 overflow-hidden">
                {group.items.map(([itemValue, label]) => (
                  <button
                    key={itemValue}
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    aria-pressed={value === itemValue}
                    onClick={() => {
                      setManualGroup({ forValue: itemValue, group: group.key });
                      onChange(itemValue);
                    }}
                    className={`min-h-8 shrink-0 cursor-pointer rounded px-3 text-xs font-semibold transition-colors ${
                      value === itemValue
                        ? 'bg-rewear-text text-white'
                        : 'bg-rewear-surface text-rewear-text hover:opacity-80'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
