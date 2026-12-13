import * as React from 'react';

import { AdminWorkspaceLayout } from '@/features/admin/AdminWorkspaceLayout';
import { AdminDisputesPage } from '@/features/admin/disputes/AdminDisputesPage';
import { ReturnLabelDialog } from '@/features/admin/disputes/ReturnLabelDialog';
import { AdminCodSettingsPage } from '@/features/admin/settings/AdminCodSettingsPage';
import { AdminUsersShopsPage } from '@/features/admin/users/AdminUsersShopsPage';
import { BuyerDisputePanel } from '@/features/orders/components/BuyerDisputePanel';
import { SellerReturnsSection } from '@/features/seller-dashboard/components/SellerReturnsSection';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  signOut: vi.fn(),
  getDisputeByOrder: vi.fn(),
  getDisputeByCase: vi.fn(),
  getShopDisputes: vi.fn(),
  getAdminDisputes: vi.fn(),
  getAdminDisputeDetail: vi.fn(),
  replyToDisputeIssue: vi.fn(),
  submitDisputeAppeal: vi.fn(),
  decideDisputeIssue: vi.fn(),
  executeDisputeRefund: vi.fn(),
  handoverReturn: vi.fn(),
  createReturnLabel: vi.fn(),
  confirmReturnReceipt: vi.fn(),
  listAdminApplications: vi.fn(),
  getAdminApplicationDetail: vi.fn(),
  decideAdminApplication: vi.fn(),
  useUserFindAll: vi.fn(),
  useUserUpdate: vi.fn(),
  useShopFindAll: vi.fn(),
}));

vi.mock('next-auth/react', () => ({
  useSession: mocks.useSession,
  signOut: mocks.signOut,
}));

vi.mock('@/modules/disputes/api', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/modules/disputes/api')>();
  return {
    ...actual,
    getDisputeByOrder: mocks.getDisputeByOrder,
    getDisputeByCase: mocks.getDisputeByCase,
    getShopDisputes: mocks.getShopDisputes,
    getAdminDisputes: mocks.getAdminDisputes,
    getAdminDisputeDetail: mocks.getAdminDisputeDetail,
    replyToDisputeIssue: mocks.replyToDisputeIssue,
    submitDisputeAppeal: mocks.submitDisputeAppeal,
    decideDisputeIssue: mocks.decideDisputeIssue,
    executeDisputeRefund: mocks.executeDisputeRefund,
    handoverReturn: mocks.handoverReturn,
    createReturnLabel: mocks.createReturnLabel,
    confirmReturnReceipt: mocks.confirmReturnReceipt,
  };
});

vi.mock('@/modules/kyc/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/modules/kyc/api')>();
  return {
    ...actual,
    listAdminApplications: mocks.listAdminApplications,
    getAdminApplicationDetail: mocks.getAdminApplicationDetail,
    decideAdminApplication: mocks.decideAdminApplication,
  };
});

vi.mock('@/shared/api/query-generated/users/users', () => ({
  useUserControllerFindAll: mocks.useUserFindAll,
  useUserControllerUpdate: mocks.useUserUpdate,
}));

vi.mock('@/shared/api/query-generated/shops/shops', () => ({
  useShopControllerFindAll: mocks.useShopFindAll,
}));

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

const futureIso = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();

const sampleDisputeDetail = {
  id: '11111111-1111-4111-8111-111111111111',
  orderId: '22222222-2222-4222-8222-222222222222',
  buyerId: '33333333-3333-4333-8333-333333333333',
  shopId: '44444444-4444-4444-8444-444444444444',
  state: 'OPEN' as const,
  createdAt: '2026-11-25T10:00:00.000Z',
  issues: [
    {
      id: '55555555-5555-4555-8555-555555555555',
      caseId: '11111111-1111-4111-8111-111111111111',
      productId: '66666666-6666-4666-8666-666666666666',
      kind: 'NOT_AS_DESCRIBED' as const,
      description: 'Undisclosed tear on sleeve cuff.',
      evidenceIds: [],
      status: 'AWAITING_APPEAL' as const,
      sellerRespondBy: '2026-11-26T10:00:00.000Z',
      reviewDueAt: '2026-11-28T10:00:00.000Z',
      maxReviewDueAt: '2026-11-30T10:00:00.000Z',
      extendedAt: null,
      extensionReason: null,
      reviewOverdue: true,
      createdAt: '2026-11-25T10:00:00.000Z',
    },
  ],
  messages: [],
  evidence: [],
  decisions: [
    {
      id: '77777777-7777-4777-8777-777777777777',
      issueId: '55555555-5555-4555-8555-555555555555',
      actorId: '88888888-8888-4888-8888-888888888888',
      outcome: 'REQUIRE_RETURN' as const,
      responsibility: 'SELLER' as const,
      reason: 'Tear was not disclosed in photos; return required for refund.',
      itemPrice: 880000,
      refundAmount: 880000,
      decidedAt: '2026-11-26T08:00:00.000Z',
      appealUntil: futureIso,
      finalizedAt: null,
      finalOutcome: null,
      finalRefundAmount: null,
      finalReason: null,
      finalActorId: null,
    },
  ],
  appeals: [],
  returns: [
    {
      id: '99999999-9999-4999-8999-999999999999',
      decisionId: '77777777-7777-4777-8777-777777777777',
      orderId: '22222222-2222-4222-8222-222222222222',
      productId: '66666666-6666-4666-8666-666666666666',
      state: 'AWAITING_HANDOVER' as const,
      mode: 'SIMULATION' as const,
      labelCode: 'RETURN-4091',
      instructions: 'Drop off at nearest GHN station within 5 days.',
      handoverBy: futureIso,
      handoverAt: null,
      deliveredAt: null,
      readyAt: null,
    },
  ],
};

describe('Admin workspace, disputes, KYC & COD reconciliation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useSession.mockReturnValue({
      status: 'authenticated',
      data: { user: { id: 'admin-1', fullName: 'Admin Tam', role: 'ADMIN' } },
    });
    mocks.useUserUpdate.mockReturnValue({ mutate: vi.fn(), isPending: false });
  });

  it('guards AdminWorkspaceLayout for non-admin accounts and renders navigation for ADMIN', () => {
    mocks.useSession.mockReturnValueOnce({
      status: 'authenticated',
      data: { user: { id: 'user-1', fullName: 'Buyer', role: 'USER' } },
    });
    const { rerender } = render(
      <AdminWorkspaceLayout activeNav="disputes" title="Disputes">
        <div>Secret console</div>
      </AdminWorkspaceLayout>,
    );
    expect(screen.getByText('Access denied')).toBeInTheDocument();
    expect(screen.queryByText('Secret console')).not.toBeInTheDocument();

    rerender(
      <AdminWorkspaceLayout activeNav="disputes" title="Disputes">
        <div>Secret console</div>
      </AdminWorkspaceLayout>,
    );
    expect(screen.getByText('Secret console')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Disputes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Users & Shops' })).toHaveAttribute(
      'href',
      '/admin/users',
    );
    expect(
      screen.getByRole('link', { name: 'COD & Settings' }),
    ).toHaveAttribute('href', '/admin/settings');
  });

  it('renders BuyerDisputePanel ruling, submits 2-day appeal, and confirms return handover', async () => {
    mocks.getDisputeByOrder.mockResolvedValue({
      data: {
        ...sampleDisputeDetail,
        issues: [{ ...sampleDisputeDetail.issues[0], status: 'APPEAL_REVIEW' }],
        appeals: [
          {
            id: 'seller-appeal',
            decisionId: sampleDisputeDetail.decisions[0].id,
            party: 'SELLER',
            reason: 'Seller requests reconsideration.',
            filedAt: futureIso,
            reviewDueAt: futureIso,
          },
        ],
      },
    });
    mocks.submitDisputeAppeal.mockResolvedValue({ data: {} });
    mocks.handoverReturn.mockResolvedValue({ data: {} });

    renderWithQuery(
      <BuyerDisputePanel
        orderId={sampleDisputeDetail.orderId}
        shopName="Saigon Thrift Studio"
        enabled={true}
        active
      />,
    );

    expect(
      await screen.findByText('Undisclosed tear on sleeve cuff.'),
    ).toBeInTheDocument();
    expect(screen.getByText('RETURN-4091')).toBeInTheDocument();
    expect(screen.getByText('Seller requests reconsideration.')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'View return shipping details' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm parcel handed over' }),
    );
    await waitFor(() =>
      expect(mocks.handoverReturn).toHaveBeenCalledWith(
        '99999999-9999-4999-8999-999999999999',
      ),
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Request reconsideration/i }),
    );
    fireEvent.change(screen.getByPlaceholderText(/reconsidered/i), {
      target: { value: 'Shipping fee should also be refunded.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit appeal' }));

    await waitFor(() =>
      expect(mocks.submitDisputeAppeal).toHaveBeenCalledWith(
        '77777777-7777-4777-8777-777777777777',
        {
          reason: 'Shipping fee should also be refunded.',
          evidenceIds: [],
        },
      ),
    );
  });

  it('lets seller appeal a selected item case after buyer has filed once', async () => {
    const buyerAppeal = {
      id: 'buyer-appeal',
      decisionId: sampleDisputeDetail.decisions[0].id,
      party: 'BUYER',
      reason: 'Buyer requests reconsideration.',
      filedAt: futureIso,
      reviewDueAt: futureIso,
    };
    const detail = {
      ...sampleDisputeDetail,
      issues: [{ ...sampleDisputeDetail.issues[0], status: 'APPEAL_REVIEW' }],
      appeals: [buyerAppeal],
    };
    mocks.getShopDisputes.mockResolvedValue({ data: [detail] });
    mocks.getDisputeByCase.mockResolvedValue({ data: detail });
    mocks.submitDisputeAppeal.mockImplementation(async () => {
      mocks.getDisputeByCase.mockResolvedValue({
        data: {
          ...detail,
          appeals: [
            buyerAppeal,
            {
              ...buyerAppeal,
              id: 'seller-appeal',
              party: 'SELLER',
              reason: 'Seller appeal reason.',
            },
          ],
        },
      });
      return { data: {} };
    });
    renderWithQuery(<SellerReturnsSection shopId={detail.shopId} enabled />);
    fireEvent.click(await screen.findByRole('button', { name: /CASE #1111/i }));
    expect(await screen.findByText(buyerAppeal.reason)).toBeVisible();
    expect(mocks.getDisputeByCase).toHaveBeenCalledWith(detail.id);
    fireEvent.change(
      screen.getByPlaceholderText(/State grounds for appealing/i),
      { target: { value: 'Seller appeal reason.' } },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Submit appeal' }));
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Submit appeal' }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByText('Seller appeal reason.', { selector: 'p' }),
      ).toBeVisible();
    });
  });

  it('refreshes the appeals queue and the selected case on tab selection', async () => {
    const appealed = {
      ...sampleDisputeDetail,
      issues: [{ ...sampleDisputeDetail.issues[0], status: 'APPEAL_REVIEW' }],
    };
    mocks.getAdminDisputes
      .mockResolvedValueOnce({ data: [sampleDisputeDetail] })
      .mockResolvedValue({ data: [appealed] });
    mocks.getAdminDisputeDetail
      .mockResolvedValueOnce({ data: sampleDisputeDetail })
      .mockResolvedValue({ data: appealed });
    renderWithQuery(<AdminDisputesPage />);
    fireEvent.click(
      await screen.findByRole('button', { name: /CASE #11111111/ }),
    );
    await screen.findByRole('heading', { name: 'Case #11111111' });
    fireEvent.click(screen.getByRole('tab', { name: 'Appeals' }));
    expect(
      await screen.findByRole('button', { name: /CASE #11111111/ }),
    ).toBeInTheDocument();
    expect(await screen.findByText('Appeal under review')).toBeInTheDocument();
  });

  it('waits for a returned item and only confirms a recorded refund', async () => {
    const decision = {
      ...sampleDisputeDetail.decisions[0],
      finalizedAt: futureIso,
      finalOutcome: 'REQUIRE_RETURN',
      finalRefundAmount: 880000,
    };
    const awaitingHandover = {
      ...sampleDisputeDetail,
      decisions: [decision],
      issues: [
        { ...sampleDisputeDetail.issues[0], status: 'AWAITING_EXECUTION' },
      ],
    };
    const ready = {
      ...awaitingHandover,
      returns: [{ ...sampleDisputeDetail.returns[0], state: 'READY' }],
    };
    mocks.getAdminDisputes.mockResolvedValue({ data: [awaitingHandover] });
    mocks.getAdminDisputeDetail
      .mockResolvedValueOnce({ data: awaitingHandover })
      .mockResolvedValue({ data: ready });
    mocks.executeDisputeRefund
      .mockResolvedValueOnce({ data: null })
      .mockResolvedValueOnce({ data: { amount: 880000 } });
    renderWithQuery(<AdminDisputesPage />);
    fireEvent.click(
      await screen.findByRole('button', { name: /CASE #11111111/ }),
    );
    await screen.findByRole('heading', { name: 'Case #11111111' });
    expect(
      screen.queryByRole('button', { name: 'Execute refund' }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'All' }));
    fireEvent.click(
      await screen.findByRole('button', { name: 'Execute refund' }),
    );
    expect(
      await screen.findByText(
        'No refund was issued. Check the return and funding status.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Refund execution recorded.'),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Execute refund' }));
    expect(
      await screen.findByText('Refund execution recorded.'),
    ).toBeInTheDocument();
  });

  it('allows seller to view shop returns, send reply, and confirm returned item receipt', async () => {
    const activeDetail = {
      ...sampleDisputeDetail,
      issues: [{ ...sampleDisputeDetail.issues[0], status: 'ACTIVE' as const }],
    };
    mocks.getShopDisputes.mockResolvedValue({ data: [activeDetail] });
    mocks.getDisputeByCase.mockResolvedValue({ data: activeDetail });
    mocks.replyToDisputeIssue.mockResolvedValue({ data: {} });
    mocks.confirmReturnReceipt.mockResolvedValue({ data: {} });

    renderWithQuery(
      <SellerReturnsSection
        shopId={sampleDisputeDetail.shopId}
        enabled={true}
      />,
    );

    const caseBtn = await screen.findByRole('button', { name: /CASE #1111/i });
    fireEvent.click(caseBtn);

    const replyBox = await screen.findByPlaceholderText(
      /Explain your packing record/i,
    );
    fireEvent.change(replyBox, {
      target: { value: 'Flaw was disclosed in listing photo 3.' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Send seller response' }),
    );

    await waitFor(() =>
      expect(mocks.replyToDisputeIssue).toHaveBeenCalledWith(
        '55555555-5555-4555-8555-555555555555',
        {
          text: 'Flaw was disclosed in listing photo 3.',
          evidenceIds: [],
        },
      ),
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm returned item received' }),
    );
    await waitFor(() =>
      expect(mocks.confirmReturnReceipt).toHaveBeenCalledWith(
        '99999999-9999-4999-8999-999999999999',
      ),
    );
  });

  it('lets admin approve a partial refund on an overdue dispute', async () => {
    const activeDetail = {
      ...sampleDisputeDetail,
      issues: [{ ...sampleDisputeDetail.issues[0], status: 'ACTIVE' as const }],
      decisions: [],
      returns: [],
    };
    mocks.getAdminDisputes.mockResolvedValue({ data: [activeDetail] });
    mocks.getAdminDisputeDetail.mockResolvedValue({ data: activeDetail });
    mocks.decideDisputeIssue.mockResolvedValue({ data: {} });

    renderWithQuery(<AdminDisputesPage />);

    expect(await screen.findByText('Overdue SLA')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /CASE #1111/i }));

    const ruleBtn = await screen.findByRole('button', {
      name: 'Record ruling',
    });
    fireEvent.click(ruleBtn);

    const refundAmount = screen.getByRole('textbox', {
      name: /Refund amount in VND/i,
    });

    fireEvent.change(
      screen.getByPlaceholderText(/Document evidence findings/i),
      {
        target: { value: 'Confirmed undisclosed cuff tear from buyer photos.' },
      },
    );
    fireEvent.change(refundAmount, { target: { value: '40.000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm ruling' }));
    expect(screen.getByRole('alert')).toHaveTextContent('using digits only');
    expect(mocks.decideDisputeIssue).not.toHaveBeenCalled();
    fireEvent.change(refundAmount, { target: { value: '40000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm ruling' }));

    await waitFor(() =>
      expect(mocks.decideDisputeIssue).toHaveBeenCalledWith(
        '55555555-5555-4555-8555-555555555555',
        {
          outcome: 'UPHOLD_CLAIM',
          responsibility: 'SELLER',
          reason: 'Confirmed undisclosed cuff tear from buyer photos.',
          refundAmount: 40_000,
        },
      ),
    );
  });

  it.each(['APPROVED', 'REJECTED', 'STALE'] as const)(
    'uses the paginated admin KYC queue and submits %s',
    async (outcome) => {
      mocks.useUserFindAll.mockReturnValue({
        isPending: false,
        isError: false,
        data: {
          data: {
            data: [
              {
                id: 'u-1',
                email: 'linh@rewear.vn',
                fullName: 'Nguyen Thuy Linh',
                role: 'USER',
                status: 'ACTIVE',
                createdAt: '2026-11-20T08:00:00.000Z',
              },
            ],
            meta: { totalItems: 1 },
            links: { next: null },
          },
        },
      });
      mocks.useShopFindAll.mockReturnValue({
        isPending: false,
        isError: false,
        data: {
          data: {
            data: [
              {
                id: 'shop-fixture',
                name: 'Fixture shop',
                status: 'ACTIVE',
                createdAt: '2026-11-20T08:00:00.000Z',
              },
            ],
          },
        },
      });
      mocks.listAdminApplications.mockResolvedValue({
        data: {
          data: [
            {
              id: 'aaaa1111-1111-4111-8111-111111111111',
              shopId: 'bbbb1111-1111-4111-8111-111111111111',
              submittedAt: '2026-11-25T10:00:00.000Z',
              reviewedAt: null,
              reason: null,
              createdAt: '2026-11-25T09:00:00.000Z',
              updatedAt: '2026-11-25T10:00:00.000Z',
            },
          ],
          meta: { currentPage: 1, totalPages: 2 },
          links: { current: 'page=1', next: 'page=2' },
        },
      });
      mocks.getAdminApplicationDetail.mockResolvedValue({
        data: {
          id: 'aaaa1111-1111-4111-8111-111111111111',
          shopId: 'bbbb1111-1111-4111-8111-111111111111',
          submittedAt: '2026-11-25T10:00:00.000Z',
          reviewedAt: null,
          reason: null,
          createdAt: '2026-11-25T09:00:00.000Z',
          updatedAt: '2026-11-25T10:00:00.000Z',
          applicantId: 'u-1',
          reviewedById: null,
          identity: { documentNumber: '000000000001' },
          documents: [],
        },
      });
      mocks.decideAdminApplication.mockResolvedValue({ data: {} });
      if (outcome === 'STALE') {
        mocks.decideAdminApplication.mockRejectedValueOnce({
          isAxiosError: true,
          response: { status: 404 },
        });
      }

      renderWithQuery(<AdminUsersShopsPage />);

      expect(screen.getByText('Nguyen Thuy Linh')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('tab', { name: 'Shops' }));
      expect(screen.getByText('Fixture shop')).toBeInTheDocument();
      fireEvent.click(screen.getByRole('tab', { name: 'Owner KYC' }));

      const reviewBtn = await screen.findByRole('button', {
        name: 'Review KYC',
      });
      expect(mocks.listAdminApplications).toHaveBeenCalledWith(
        { page: 1, limit: 50 },
        expect.objectContaining({ signal: expect.any(AbortSignal) }),
      );
      fireEvent.click(reviewBtn);

      expect(await screen.findByText('000000000001')).toBeInTheDocument();
      expect(
        screen.queryByLabelText('Filter KYC by status'),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('option', { name: 'Request clearer info' }),
      ).not.toBeInTheDocument();
      fireEvent.change(
        screen.getByPlaceholderText(/Reason shown to the seller/i),
        { target: { value: 'CCCD verified cleanly.' } },
      );
      fireEvent.change(screen.getByLabelText('Decision'), {
        target: { value: outcome === 'STALE' ? 'REJECTED' : outcome },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Submit decision' }));

      await waitFor(() =>
        expect(mocks.decideAdminApplication).toHaveBeenCalledWith(
          'aaaa1111-1111-4111-8111-111111111111',
          {
            outcome: outcome === 'STALE' ? 'REJECTED' : outcome,
            reason: 'CCCD verified cleanly.',
          },
        ),
      );

      if (outcome === 'STALE') {
        expect(
          await screen.findByText(
            'This application is no longer available for review.',
          ),
        ).toBeInTheDocument();
        expect(
          screen.queryByRole('button', { name: 'Submit decision' }),
        ).not.toBeInTheDocument();
        fireEvent.click(
          screen.getByRole('button', { name: 'Refresh KYC queue' }),
        );
      } else {
        expect(
          await screen.findByText('KYC review decision saved.'),
        ).toBeInTheDocument();
      }

      const next = screen.getByRole('button', { name: 'Next' });
      await waitFor(() => expect(next).toBeEnabled());
      fireEvent.click(next);
      await waitFor(() =>
        expect(mocks.listAdminApplications).toHaveBeenLastCalledWith(
          { page: 2, limit: 50 },
          expect.objectContaining({ signal: expect.any(AbortSignal) }),
        ),
      );
    },
  );

  it('explains shipment reconciliation and renders platform policy parameters in AdminCodSettingsPage', () => {
    renderWithQuery(<AdminCodSettingsPage />);

    expect(
      screen.getByText(
        /COD collections are reconciled through shipment updates/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Record collection' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Record remittance' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('72 hours after delivery')).toBeInTheDocument();
    expect(screen.getByText('3–5 business days')).toBeInTheDocument();
    expect(screen.getByText('2 business days')).toBeInTheDocument();
  });
});

it('attaches an existing GHN return waybill without parcel data', async () => {
  mocks.createReturnLabel.mockClear();
  mocks.createReturnLabel.mockResolvedValue({ data: {} });
  const onDone = vi.fn().mockResolvedValue(undefined);
  renderWithQuery(
    <ReturnLabelDialog
      returnCase={sampleDisputeDetail.returns[0]}
      onClose={vi.fn()}
      onDone={onDone}
    />,
  );
  fireEvent.click(screen.getByRole('radio', { name: 'Use existing waybill' }));
  fireEvent.change(screen.getByLabelText('Waybill / tracking code'), {
    target: { value: ' GHN-RET-123 ' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Issue label' }));
  await waitFor(() =>
    expect(mocks.createReturnLabel).toHaveBeenCalledWith(
      sampleDisputeDetail.returns[0].id,
      {
        waybillCode: 'GHN-RET-123',
        instructions: 'Prepaid return label; hand over parcel within 5 days.',
      },
    ),
  );
  expect(screen.queryByLabelText('Mode')).not.toBeInTheDocument();
});

it('creates a GHN return with parcel data and retries against the same return', async () => {
  mocks.createReturnLabel.mockReset();
  mocks.createReturnLabel
    .mockRejectedValueOnce(new Error('GHN booking unavailable'))
    .mockResolvedValueOnce({ data: {} });
  const onDone = vi.fn().mockResolvedValue(undefined);
  const returnCase = sampleDisputeDetail.returns[0];
  renderWithQuery(
    <ReturnLabelDialog
      returnCase={returnCase}
      onClose={vi.fn()}
      onDone={onDone}
    />,
  );
  expect(screen.getByRole('radio', { name: 'Create with GHN' })).toBeChecked();
  for (const [label, value] of [
    ['Weight (g)', '500'],
    ['Length (cm)', '30'],
    ['Width (cm)', '20'],
    ['Height (cm)', '10'],
  ]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  const submit = screen.getByRole('button', { name: 'Create GHN waybill' });
  fireEvent.change(screen.getByLabelText('Length (cm)'), {
    target: { value: '30.5' },
  });
  fireEvent.click(submit);
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Length (cm) must be a whole number between 1 and 200.',
  );
  expect(mocks.createReturnLabel).not.toHaveBeenCalled();
  fireEvent.change(screen.getByLabelText('Length (cm)'), {
    target: { value: '30' },
  });
  fireEvent.click(submit);
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'GHN booking unavailable',
  );
  expect(onDone).not.toHaveBeenCalled();
  fireEvent.click(submit);
  await waitFor(() => expect(onDone).toHaveBeenCalledOnce());
  const request = {
    parcel: { weightGrams: 500, lengthCm: 30, widthCm: 20, heightCm: 10 },
    instructions: 'Prepaid return label; hand over parcel within 5 days.',
  };
  expect(mocks.createReturnLabel).toHaveBeenNthCalledWith(
    1,
    returnCase.id,
    request,
  );
  expect(mocks.createReturnLabel).toHaveBeenNthCalledWith(
    2,
    returnCase.id,
    request,
  );
});
