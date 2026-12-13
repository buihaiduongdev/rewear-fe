import { MessageWorkspace } from '@/modules/chat/components/MessageWorkspace';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { api, auth } = vi.hoisted(() => ({
  auth: { userId: 'buyer-1' },
  api: {
    listConversations: vi.fn(),
    openConversation: vi.fn(),
    listMessages: vi.fn(),
    sendMessage: vi.fn(),
    markRead: vi.fn(),
    getProductContext: vi.fn(),
    getOrderContext: vi.fn(),
  },
}));

vi.mock('@/shared/api/generated/buyer–shop-chat/buyer–shop-chat', () => ({
  chatControllerList: api.listConversations,
  chatControllerOpen: api.openConversation,
  chatControllerMessages: api.listMessages,
  chatControllerSend: api.sendMessage,
  chatControllerRead: api.markRead,
}));
vi.mock('@/shared/api/generated/products/products', () => ({
  productControllerFindOne: api.getProductContext,
}));
vi.mock('@/shared/api/generated/orders/orders', () => ({
  orderControllerBuyerDetail: api.getOrderContext,
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({
    status: 'authenticated',
    data: { user: { id: auth.userId } },
  }),
}));

const conversation = {
  id: 'thread-1',
  buyerId: 'buyer-1',
  buyerName: 'Buyer One',
  shopId: 'shop-1',
  shopName: 'Hanoi Archive',
  side: 'BUYER' as const,
  unreadCount: 2,
  lastMessageAt: '2026-11-25T10:00:00.000Z',
};

function renderChat(props?: {
  initialShopId?: string;
  initialProductId?: string;
  initialOrderId?: string;
}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MessageWorkspace side="BUYER" {...props} />
    </QueryClientProvider>,
  );
}

describe('MessageWorkspace', () => {
  beforeEach(() => {
    auth.userId = 'buyer-1';
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
    api.listConversations.mockResolvedValue({
      data: { items: [conversation], total: 1, limit: 50, offset: 0 },
    });
    api.openConversation.mockResolvedValue({ data: conversation });
    api.listMessages.mockResolvedValue({
      data: {
        items: [
          {
            id: 'msg-1',
            conversationId: 'thread-1',
            senderId: 'seller-1',
            text: 'Hello, this item is available.',
            media: [],
            createdAt: '2026-11-25T10:00:00.000Z',
          },
        ],
        total: 1,
        limit: 50,
        offset: 0,
      },
    });
    api.markRead.mockResolvedValue({
      data: { ...conversation, unreadCount: 0 },
    });
    api.sendMessage.mockResolvedValue({ data: { id: 'msg-2' } });
    api.getProductContext.mockResolvedValue({
      data: {
        id: 'prod-1',
        title: 'Lemaire wool coat',
        price: 580000,
        status: 'ACTIVE',
      },
    });
    api.getOrderContext.mockResolvedValue({
      data: {
        id: 'order-1',
        orderCode: 'RW-009911',
        status: 'shipping',
        total: 610000,
      },
    });
  });

  it('isolates cached context and clears the draft when accounts switch', async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 60_000 } },
    });
    const view = () => (
      <QueryClientProvider client={client}>
        <MessageWorkspace
          side="BUYER"
          initialShopId="shop-1"
          initialOrderId="order-1"
        />
      </QueryClientProvider>
    );
    const { rerender } = render(view());
    expect(await screen.findByText('Order RW-009911')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), {
      target: { value: 'Private buyer one draft' },
    });

    api.getOrderContext.mockRejectedValue(new Error('Forbidden'));
    api.openConversation.mockResolvedValue({
      data: { ...conversation, id: 'thread-2', buyerId: 'buyer-2' },
    });
    auth.userId = 'buyer-2';
    rerender(view());

    expect(screen.queryByText('Order RW-009911')).not.toBeInTheDocument();
    await waitFor(() => expect(api.getOrderContext).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('');
    expect(api.openConversation).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('Order RW-009911')).not.toBeInTheDocument();
  });

  it('marks unread conversation read and sends text-only messages', async () => {
    renderChat();

    expect(await screen.findByLabelText('2 unread')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hanoi Archive/i }));

    expect(
      await screen.findByText('Hello, this item is available.'),
    ).toBeInTheDocument();
    await waitFor(() => expect(api.markRead).toHaveBeenCalledWith('thread-1'));

    const input = screen.getByRole('textbox', { name: 'Message' });
    fireEvent.change(input, { target: { value: 'Checking on delivery' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() =>
      expect(api.sendMessage).toHaveBeenCalledWith('thread-1', {
        text: 'Checking on delivery',
      }),
    );
  });

  it('shows the fetched product photo and falls back when loading fails', async () => {
    api.getProductContext.mockResolvedValue({
      data: {
        id: 'prod-1',
        title: 'Lemaire wool coat',
        price: 580000,
        status: 'ACTIVE',
        coverUrl: 'https://images.example.com/coat.jpg',
      },
    });
    renderChat({ initialShopId: 'shop-1', initialProductId: 'prod-1' });
    const photo = await screen.findByRole('img', { name: 'Lemaire wool coat' });
    expect(photo).toHaveAttribute('src', 'https://images.example.com/coat.jpg');
    fireEvent.error(photo);
    expect(
      screen.getByRole('img', {
        name: 'Photo unavailable for Lemaire wool coat',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Lemaire wool coat/ }),
    ).toHaveAttribute('href', '/products/prod-1');
  });

  it('shows a photo fallback when the fetched product has no cover photo', async () => {
    renderChat({ initialShopId: 'shop-1', initialProductId: 'prod-1' });
    expect(
      await screen.findByRole('img', {
        name: 'Photo unavailable for Lemaire wool coat',
      }),
    ).toBeInTheDocument();
  });

  it('loads product and order context from query params via separate APIs', async () => {
    renderChat({
      initialShopId: 'shop-1',
      initialProductId: 'prod-1',
      initialOrderId: 'order-1',
    });

    expect(await screen.findByText('Lemaire wool coat')).toBeInTheDocument();
    expect(await screen.findByText('Order RW-009911')).toBeInTheDocument();
    expect(api.getProductContext).toHaveBeenCalledWith('prod-1');
    expect(api.getOrderContext).toHaveBeenCalledWith('order-1');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    expect(
      screen.queryByRole('button', { name: 'Attach product' }),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox', { name: 'Message' }), {
      target: { value: '  Is this still available?  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() =>
      expect(api.sendMessage).toHaveBeenCalledWith('thread-1', {
        text: 'Is this still available?',
      }),
    );
    expect(screen.getByText('Lemaire wool coat')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: 'Dismiss product context' }),
    );
    expect(screen.queryByText('Lemaire wool coat')).not.toBeInTheDocument();
    expect(screen.getByText('Order RW-009911')).toBeInTheDocument();
  });
});
