import { SellerListingEditorPage } from '@/features/seller/listing-editor/components/SellerListingEditorPage';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithQuery } from '../../_helpers/test-utils';

const api = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  submit: vi.fn(),
  cancelSubmission: vi.fn(),
  moderation: vi.fn(),
  upload: vi.fn(),
  attach: vi.fn(),
  find: vi.fn(),
  categories: vi.fn(),
  media: vi.fn(),
  axiosPost: vi.fn(),
  replace: vi.fn(),
  search: '',
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: api.replace }),
  useSearchParams: () => new URLSearchParams(api.search),
}));
vi.mock('@/shared/api/query-generated/categories/categories', () => ({
  categoryControllerFindAll: api.categories,
}));
vi.mock('@/shared/api/query-generated/products/products', () => ({
  productControllerCreate: api.create,
  productControllerFindManaged: api.find,
  productControllerSuggestDescription: api.axiosPost,
  productControllerUpdate: api.update,
}));
vi.mock('@/shared/api/query-generated/moderation/moderation', () => ({
  moderationControllerSubmit: api.submit,
  moderationControllerCancelSubmission: api.cancelSubmission,
  moderationControllerFindOneForShop: api.moderation,
}));
vi.mock('@/shared/api/media-upload', () => ({
  uploadMedia: api.upload,
}));
vi.mock('@/shared/api/query-generated/product-media/product-media', () => ({
  productMediaControllerFindForManagement: api.media,
  productMediaControllerConfirmUpload: api.attach,
  productMediaControllerDelete: vi.fn(),
  productMediaControllerSetCover: vi.fn(),
}));

const renderEditor = () =>
  renderWithQuery(<SellerListingEditorPage shopId="shop-1" />);

async function chooseCategory() {
  fireEvent.click(screen.getByLabelText('Category'));
  fireEvent.click(await screen.findByRole('option', { name: 'Outerwear' }));
}

describe('seller listing editor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.search = '';
    api.categories.mockResolvedValue({
      data: [{ id: 'cat-1', name: 'Outerwear', isActive: true }],
    });
    api.media.mockResolvedValue({ data: [] });
    api.moderation.mockResolvedValue({ data: { reason: null, version: 1 } });
  });

  it('creates a draft using the current shop and entered data', async () => {
    api.create.mockResolvedValue({
      data: { id: 'product-1', status: 'DRAFT' },
    });
    api.find.mockResolvedValue({
      data: {
        id: 'product-1',
        title: 'Coat',
        status: 'DRAFT',
        measurements: {},
      },
    });
    renderEditor();
    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Coat' },
    });
    fireEvent.change(screen.getByLabelText('Price (VND)'), {
      target: { value: '200000' },
    });
    expect(screen.getByLabelText('Category')).toHaveAttribute(
      'aria-required',
      'true',
    );
    await chooseCategory();
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(() =>
      expect(api.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Coat',
          price: 200000,
          categoryId: 'cat-1',
          shopId: 'shop-1',
        }),
        { headers: { 'X-Shop-Id': 'shop-1' } },
      ),
    );
    expect(api.replace).toHaveBeenCalledWith('/selling/new?id=product-1');
  });

  it('loads an existing listing and submits only after saving', async () => {
    api.search = 'id=product-2';
    api.find.mockResolvedValue({
      data: {
        id: 'product-2',
        title: 'Existing',
        condition: 'EXCELLENT',
        price: 350000,
        size: 'M',
        brand: 'Uniqlo',
        color: 'Navy',
        description: 'Gently worn wool coat in excellent condition.',
        status: 'DRAFT',
        measurements: { chest: 54, length: 70 },
      },
    });
    api.media.mockResolvedValue({
      data: [
        {
          id: 'm1',
          url: 'https://img.test/1.jpg',
          role: 'COVER',
          angle: 'FRONT',
        },
        {
          id: 'm2',
          url: 'https://img.test/2.jpg',
          role: 'GALLERY',
          angle: 'BACK',
        },
        {
          id: 'm3',
          url: 'https://img.test/3.jpg',
          role: 'GALLERY',
          angle: 'LABEL',
        },
      ],
    });
    api.update.mockResolvedValue({ data: { status: 'DRAFT' } });
    api.submit.mockResolvedValue(undefined);
    renderEditor();
    expect(await screen.findByDisplayValue('Existing')).toBeInTheDocument();
    expect(
      screen.queryByText(/Saving changes moves this listing to Draft/i),
    ).not.toBeInTheDocument();
    await chooseCategory();
    fireEvent.click(screen.getByRole('button', { name: 'Submit for review' }));
    await waitFor(() =>
      expect(api.submit).toHaveBeenCalledWith('product-2', {
        headers: { 'X-Shop-Id': 'shop-1' },
      }),
    );
    expect(api.update.mock.invocationCallOrder[0]).toBeLessThan(
      api.submit.mock.invocationCallOrder[0],
    );
  });

  it('shows API errors instead of reporting a successful save', async () => {
    api.create.mockRejectedValue(new Error('Save failed'));
    renderEditor();
    await chooseCategory();
    fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Save failed');
    expect(api.replace).not.toHaveBeenCalled();
  });

  it('calls Gemini AI suggest-description and populates the description field', async () => {
    api.axiosPost.mockResolvedValue({
      data: {
        description: 'Áo khoác dạ dáng dài tình trạng rất mới, form đứng đẹp.',
        model: 'gemini-2.5-flash',
      },
    });
    renderEditor();

    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Wool Overcoat' },
    });
    await chooseCategory();
    fireEvent.click(screen.getByLabelText('Condition'));
    fireEvent.click(await screen.findByRole('option', { name: 'Very good' }));
    fireEvent.change(screen.getByLabelText('Brand'), {
      target: { value: 'Uniqlo' },
    });
    fireEvent.change(screen.getByLabelText('Size'), {
      target: { value: 'M' },
    });
    fireEvent.change(screen.getByLabelText('AI notes (optional)'), {
      target: { value: 'Worn twice only' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Suggest description with AI/i }),
    );

    await waitFor(() =>
      expect(api.axiosPost).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Wool Overcoat',
          categoryName: 'Outerwear',
          condition: 'EXCELLENT',
          brand: 'Uniqlo',
          size: 'M',
          notes: 'Worn twice only',
        }),
        expect.objectContaining({
          headers: { 'x-shop-id': 'shop-1' },
        }),
      ),
    );

    expect(screen.getByLabelText('Description')).toHaveValue(
      'Áo khoác dạ dáng dài tình trạng rất mới, form đứng đẹp.',
    );
  });

  it('shows a user-friendly error when Gemini AI suggestion fails', async () => {
    api.axiosPost.mockRejectedValue(
      new Error('AI description suggestion is currently unavailable'),
    );
    renderEditor();
    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Denim Jacket' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: /Suggest description with AI/i }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'AI description suggestion is currently unavailable',
    );
  });

  it('displays the re-moderation warning banner when editing an ACTIVE listing', async () => {
    api.search = 'id=product-live';
    api.find.mockResolvedValue({
      data: {
        id: 'product-live',
        title: 'Live Trench Coat',
        status: 'ACTIVE',
        measurements: {},
      },
    });
    renderEditor();

    expect(
      await screen.findByDisplayValue('Live Trench Coat'),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Saving changes moves this listing to Draft/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Save as draft' }),
    ).toBeInTheDocument();
    api.update.mockResolvedValue({ data: { status: 'DRAFT' } });
    await chooseCategory();
    fireEvent.click(screen.getByRole('button', { name: 'Save as draft' }));
    expect(await screen.findByText('Draft saved.')).toBeInTheDocument();
    expect(api.submit).not.toHaveBeenCalled();
  });

  it('cancels a pending submission and reloads the listing after HTTP 204', async () => {
    api.search = 'id=product-pending';
    const draft = {
      id: 'product-pending',
      title: 'Pending listing',
      categoryId: 'cat-1',
      status: 'DRAFT',
      measurements: {},
    };
    api.find
      .mockResolvedValueOnce({ data: { ...draft, status: 'PENDING_REVIEW' } })
      .mockResolvedValue({ data: draft });
    api.cancelSubmission.mockResolvedValue(undefined);
    renderEditor();
    fireEvent.click(
      await screen.findByRole('button', { name: 'Cancel submission' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Submit for review' }),
    ).toBeInTheDocument();
    expect(api.cancelSubmission).toHaveBeenCalledWith('product-pending', {
      headers: { 'X-Shop-Id': 'shop-1' },
    });
  });

  it('uploads a public photo and attaches its media ID to the draft', async () => {
    api.search = 'id=product-photo';
    api.find.mockResolvedValue({
      data: { id: 'product-photo', status: 'DRAFT', measurements: {} },
    });
    api.upload.mockResolvedValue('media-1');
    api.attach.mockResolvedValue(undefined);
    renderEditor();

    const file = new File(['photo'], 'coat.jpg', { type: 'image/jpeg' });
    fireEvent.change(await screen.findByLabelText('Upload Front photo'), {
      target: { files: [file] },
    });

    expect(await screen.findByText('Photo uploaded.')).toBeInTheDocument();
    expect(api.upload).toHaveBeenCalledWith(file, 'public');
    expect(api.attach).toHaveBeenCalledWith(
      'product-photo',
      { mediaId: 'media-1', angle: 'FRONT' },
      { headers: { 'X-Shop-Id': 'shop-1' } },
    );
  });
});
