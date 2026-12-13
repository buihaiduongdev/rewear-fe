'use client';

import { useState } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';

import { getApiErrorMessage } from '@/shared/api/api-error';
import { axiosClient } from '@/shared/api/axios-client';
import { uploadMedia } from '@/shared/api/media-upload';
import type { ProductMediaControllerConfirmUploadBodyAngle } from '@/shared/api/models';
import { categoryControllerFindAll } from '@/shared/api/query-generated/categories/categories';
import {
  moderationControllerCancelSubmission,
  moderationControllerFindOneForShop,
  moderationControllerSubmit,
} from '@/shared/api/query-generated/moderation/moderation';
import {
  productMediaControllerConfirmUpload,
  productMediaControllerDelete,
  productMediaControllerFindForManagement,
  productMediaControllerSetCover,
} from '@/shared/api/query-generated/product-media/product-media';
import {
  productControllerCreate,
  productControllerFindManaged,
  productControllerUpdate,
} from '@/shared/api/query-generated/products/products';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import {
  getListingBody,
  listingMeasurementFields,
} from '../utils/listing-form';

type SuggestDescriptionResponseEnvelope = {
  data?: {
    description?: string;
    model?: string;
  };
};

type SuggestDescriptionPayload = {
  title: string;
  categoryName?: string;
  brand?: string;
  condition?: 'FAIR' | 'GOOD' | 'EXCELLENT' | 'PRISTINE';
  size?: string;
  color?: string;
  measurements?: Record<string, number>;
  repairs?: string;
  defects?: string[];
  notes?: string;
};

export function useSellerListingEditor(shopId: string) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [productId, setProductId] = useState(searchParams.get('id') ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [aiSuggesting, setAiSuggesting] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiModel, setAiModel] = useState('');
  const [angle, setAngle] =
    useState<NonNullable<ProductMediaControllerConfirmUploadBodyAngle>>(
      'FRONT',
    );
  const queryClient = useQueryClient();
  const request = { headers: { 'X-Shop-Id': shopId } };

  const product = useQuery({
    queryKey: ['seller-product', shopId, productId],
    queryFn: () => productControllerFindManaged(productId, request),
    enabled: !!shopId && !!productId,
  });
  const categories = useQuery({
    queryKey: ['listing-categories'],
    queryFn: () => categoryControllerFindAll(),
  });
  const media = useQuery({
    queryKey: ['seller-product-media', shopId, productId],
    queryFn: () => productMediaControllerFindForManagement(productId, request),
    enabled: !!shopId && !!productId,
  });
  const moderation = useQuery({
    queryKey: ['seller-product-moderation', shopId, productId],
    queryFn: () => moderationControllerFindOneForShop(productId, request),
    enabled: Boolean(shopId && productId && product.data),
    retry: false,
    meta: { skipErrorToast: true },
  });

  async function refreshListing(id: string) {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['seller-my-products', shopId],
      }),
      queryClient.invalidateQueries({
        queryKey: ['seller-product', shopId, id],
      }),
      queryClient.invalidateQueries({
        queryKey: ['seller-product-moderation', shopId, id],
      }),
    ]);
  }

  async function save(form: HTMLFormElement, submit: boolean) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const body = getListingBody(form);
      let id = productId;
      if (id) {
        await productControllerUpdate(id, body, request);
      } else {
        const created = await productControllerCreate(
          { ...body, shopId },
          request,
        ).catch((cause: unknown) => {
          if (isAxiosError(cause) && cause.response?.status === 404) {
            throw new Error(
              'The selected shop or category is no longer available.',
            );
          }
          throw cause;
        });
        id = created.data.id;
        setProductId(id);
        router.replace(`/selling/new?id=${encodeURIComponent(id)}`);
      }

      try {
        if (submit) await moderationControllerSubmit(id, request);
        setMessage(submit ? 'Listing submitted for review.' : 'Draft saved.');
      } finally {
        await refreshListing(id);
      }
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function cancelSubmission() {
    if (!productId) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await moderationControllerCancelSubmission(productId, request);
      await refreshListing(productId);
      setMessage('Submission cancelled. The listing is now a draft.');
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function suggestDescription(
    form: HTMLFormElement,
    notes = '',
  ): Promise<string | null> {
    setAiError('');
    const data = new FormData(form);
    const readText = (key: string) => String(data.get(key) ?? '').trim();

    const title = readText('title');
    if (!title) {
      setAiError('Enter a listing title before requesting an AI description.');
      return null;
    }

    const categoryId = readText('categoryId');
    const categoryName = categories.data?.data.find(
      (cat) => cat.id === categoryId,
    )?.name;
    const condition = readText('condition') as
      SuggestDescriptionPayload['condition'] | '';
    const brand = readText('brand');
    const size = readText('size');
    const color = readText('color');
    const repairs = readText('repairs');
    const trimmedNotes = notes.trim();

    const measurements: Record<string, number> = {};
    for (const field of listingMeasurementFields) {
      const raw = readText(field);
      const parsed = raw ? Number(raw) : NaN;
      if (Number.isFinite(parsed) && parsed > 0) {
        measurements[field] = parsed;
      }
    }

    const existingDefects = (product.data?.data.defects ?? [])
      .map((defect) => defect.description.trim())
      .filter(Boolean);

    const payload: SuggestDescriptionPayload = {
      title,
      ...(categoryName ? { categoryName } : {}),
      ...(brand ? { brand } : {}),
      ...(condition ? { condition } : {}),
      ...(size ? { size } : {}),
      ...(color ? { color } : {}),
      ...(Object.keys(measurements).length > 0 ? { measurements } : {}),
      ...(repairs ? { repairs } : {}),
      ...(existingDefects.length > 0 ? { defects: existingDefects } : {}),
      ...(trimmedNotes ? { notes: trimmedNotes } : {}),
    };

    setAiSuggesting(true);
    try {
      const response = (await axiosClient.post(
        '/products/suggest-description',
        payload,
        {
          headers: { 'x-shop-id': shopId },
          timeout: 20_000,
        },
      )) as SuggestDescriptionResponseEnvelope;

      const suggested = response?.data?.description?.trim();
      if (!suggested) {
        setAiError(
          'AI could not generate a description right now. Please try again or write one manually.',
        );
        return null;
      }
      setAiModel(response?.data?.model ?? 'Gemini AI');
      return suggested;
    } catch (cause) {
      const apiMessage = getApiErrorMessage(cause);
      setAiError(
        apiMessage ||
          'AI description suggestion is currently unavailable. You can still write your description manually.',
      );
      return null;
    } finally {
      setAiSuggesting(false);
    }
  }

  async function upload(file: File) {
    if (!productId) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const mediaId = await uploadMedia(file, 'public');
      await productMediaControllerConfirmUpload(
        productId,
        { mediaId, angle },
        request,
      );
      await Promise.all([media.refetch(), refreshListing(productId)]);
      setMessage('Photo uploaded.');
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function updatePhoto(action: 'delete' | 'cover', id: string) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (action === 'delete')
        await productMediaControllerDelete(productId, id, request);
      else await productMediaControllerSetCover(productId, id, request);
      await Promise.all([media.refetch(), refreshListing(productId)]);
      setMessage(
        action === 'delete' ? 'Photo removed.' : 'Cover photo updated.',
      );
    } catch (cause) {
      setError(getApiErrorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  return {
    productId,
    busy,
    message,
    error,
    aiSuggesting,
    aiError,
    aiModel,
    angle,
    setAngle,
    product,
    categories,
    media,
    moderation,
    save,
    cancelSubmission,
    suggestDescription,
    upload,
    updatePhoto,
  };
}
