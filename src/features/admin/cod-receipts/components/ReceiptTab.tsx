'use client';

import { Tabs } from '@base-ui/react/tabs';

export function ReceiptTab({
  value,
  children,
}: {
  value: string;
  children: string;
}) {
  return (
    <Tabs.Tab
      value={value}
      className="text-rewear-muted hover:text-rewear-text focus-visible:ring-ring data-active:border-rewear-text data-active:text-rewear-text min-h-11 cursor-pointer border-b-2 border-transparent px-1 text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
    >
      {children}
    </Tabs.Tab>
  );
}
