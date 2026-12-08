import * as React from 'react';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminWorkspaceLayout as ModerationLayout } from '@/features/admin/components/AdminWorkspaceLayout';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: 'admin-1', role: 'ADMIN', fullName: 'Admin' } },
  }),
  signOut: vi.fn(),
}));

vi.mock('next/navigation', () => ({ usePathname: () => '/admin/refunds' }));

describe.each([
  ['workspace', AdminWorkspaceLayout],
  ['moderation', ModerationLayout],
] as const)('%s navigation', (_, Layout) => {
  it('links to refunds, marks it active, and closes the mobile drawer on selection', () => {
    render(
      <Layout activeNav="refunds" title="Refunds">
        Content
      </Layout>,
    );

    const navigation = screen.getByRole('navigation', {
      name: 'Admin workspace',
    });
    const refundLink = within(navigation).getByRole('link', {
      name: 'Refunds',
    });
    expect(refundLink).toHaveAttribute('href', '/admin/refunds');
    expect(refundLink).toHaveAttribute('aria-current', 'page');
    expect(
      within(navigation).getByRole('link', { name: 'Delivery verification' }),
    ).toHaveAttribute('href', '/admin/delivery-verifications');
    fireEvent.click(
      screen.getByRole('button', { name: 'Toggle admin navigation' }),
    );
    expect(
      screen.getByRole('button', { name: 'Close navigation menu' }),
    ).toBeInTheDocument();
    refundLink.addEventListener('click', (event) => event.preventDefault());
    fireEvent.click(refundLink);
    expect(
      screen.queryByRole('button', { name: 'Close navigation menu' }),
    ).not.toBeInTheDocument();
  });
});
