import Link from 'next/link';

import { ProductConditionDetails } from '@/features/product-detail/components/ProductConditionDetails';
import { ProductDetailShell } from '@/features/product-detail/components/ProductDetailShell';
import { ProductHowToMeasureModal } from '@/features/product-detail/components/ProductModals';
import type { ProductControllerFindOne200Data } from '@/shared/api/models';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createQueryWrapper } from '../../_helpers/test-utils';

const push = vi.hoisted(() => vi.fn());
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: null }),
  signOut: vi.fn(),
}));
vi.mock('@/modules/cart/components/CartLink', () => ({
  CartLink: () => <Link href="/cart">Cart</Link>,
}));

vi.mock('@/shared/components/marketplace/ProductPhoto', () => ({
  ProductPhoto: ({ title }: { title: string }) => (
    <span role="img" aria-label={title} />
  ),
}));

const mockProduct: ProductControllerFindOne200Data = {
  id: 'prod-lemaire-1',
  shopId: 'shop-hanoi-1',
  categoryId: 'cat-outerwear-1',
  title: 'Relaxed double-breasted wool coat',
  description: 'Charcoal heather, 100% virgin wool. Relaxed cut, fully lined.',
  condition: 'EXCELLENT',
  size: 'FR 48 / M',
  color: 'Charcoal',
  brand: 'Lemaire',
  price: 580000,
  measurements: {
    chest: 104,
    length: 112,
    sleeve: 64,
  },
  repairs: 'Reinforced extra horn button',
  defects: [
    { description: 'Faint scuff on inner bottom hem lining', mediaIds: [] },
  ],
  shippingPackage: {
    weightGrams: 850,
    lengthCm: 40,
    widthCm: 30,
    heightCm: 15,
  },
  status: 'ACTIVE',
  mediaCount: 3,
  coverUrl: null,
  publishedAt: null,
  heldUntil: null,
  soldAt: null,
  createdAt: '2026-11-22T00:00:00.000Z',
  updatedAt: '2026-11-22T00:00:00.000Z',
  category: { id: 'cat-outerwear-1', name: 'Outerwear', slug: 'outerwear' },
  shop: { id: 'shop-hanoi-1', name: 'Hanoi Archive', logoUrl: null },
};

describe('ProductModals', () => {
  it('renders ProductHowToMeasureModal with custom measurements guide in English', () => {
    const handleClose = vi.fn();
    render(
      <ProductHowToMeasureModal
        isOpen={true}
        onClose={handleClose}
        product={mockProduct}
      />,
    );

    expect(screen.getByText('How to measure')).toBeDefined();
    expect(screen.getByText('Chest')).toBeDefined();
    expect(screen.getByText('Length')).toBeDefined();
    expect(screen.getByText('Sleeve')).toBeDefined();
    expect(screen.queryByText('Waist')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(handleClose).toHaveBeenCalledOnce();
  });
});

describe('ProductDetailShell', () => {
  it('keeps navigation and footer visible when content is loading or unavailable', () => {
    const { rerender } = render(
      <ProductDetailShell>
        <p>Loading product details</p>
      </ProductDetailShell>,
      { wrapper: createQueryWrapper() },
    );
    expect(
      screen.getByRole('link', { name: 'RE.WEAR home' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Loading product details')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Help' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toHaveClass('flex');
    rerender(
      <ProductDetailShell>
        <p>Product not found</p>
      </ProductDetailShell>,
    );
    expect(screen.getByText('Product not found')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
  it('navigates to the catalog with the search term', () => {
    render(
      <ProductDetailShell>
        <p>Product</p>
      </ProductDetailShell>,
      { wrapper: createQueryWrapper() },
    );
    const input = screen.getAllByLabelText('Search clothing and brands')[0];
    fireEvent.change(input, { target: { value: 'linen coat' } });
    fireEvent.submit(input.closest('form')!);
    expect(push).toHaveBeenCalledWith('/products?search=linen%20coat');
  });
});

describe('ProductConditionDetails', () => {
  it('shows repairs and each flaw with its available photos', () => {
    render(
      <ProductConditionDetails
        repairs="Zipper replaced"
        defects={[
          { description: 'Small stain', mediaIds: ['photo-1', 'missing'] },
          { description: 'Loose thread', mediaIds: [] },
        ]}
        media={[{ id: 'photo-1', url: 'https://example.com/stain.jpg' }]}
      />,
    );
    expect(screen.getByText('Zipper replaced')).toBeDefined();
    expect(screen.getByText('Small stain')).toBeDefined();
    expect(screen.getByText('Loose thread')).toBeDefined();
    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(
      screen.getByRole('img', { name: 'Photo of flaw: Small stain' }),
    ).toBeDefined();
  });

  it('does not invent condition details when none are provided', () => {
    const { container } = render(
      <ProductConditionDetails repairs={null} defects={[]} media={[]} />,
    );
    expect(container.firstChild).toBeNull();
  });
});
