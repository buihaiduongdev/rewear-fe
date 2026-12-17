'use client';

import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useRouter } from 'next/navigation';

import { shopProfileSchema } from '@/modules/shop/utils/shop-profile-schema';
import { uploadShopLogo } from '@/modules/shop/api/shop-logo';
import {
  shopMembershipsQueryKey,
  useShopMemberships,
} from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import { shopControllerCreate } from '@/shared/api/generated/shops/shops';
import {
  IMAGE_UPLOAD_FILE_ERROR,
  isImageUploadFile,
} from '@/shared/api/media-upload';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

import { slugify } from '../utils/shop-slug.util';

const openShopSchema = shopProfileSchema.extend({
  logoFile: z
    .custom<File | null>()
    .nullable()
    .refine((f): f is File => Boolean(f && isImageUploadFile(f)), {
      message: IMAGE_UPLOAD_FILE_ERROR,
    }),
});

type OpenShopFormValues = z.input<typeof openShopSchema>;

export function useOpenShop() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const shopNameInputId = useId();
  const shopAboutInputId = useId();

  const [copied, setCopied] = useState(false);
  const [logoPreview, setLogoPreview] = useState('');

  const {
    register,
    control,
    setValue,
    setError,
    clearErrors,
    handleSubmit,
    formState: { errors },
  } = useForm<
    OpenShopFormValues,
    unknown,
    z.output<typeof openShopSchema>
  >({
    mode: 'onChange',
    resolver: zodResolver(openShopSchema),
    defaultValues: {
      name: '',
      description: '',
      logoFile: null,
    },
  });

  const name = useWatch({ control, name: 'name' }) ?? '';
  const description = useWatch({ control, name: 'description' }) ?? '';
  const logoFile = useWatch({ control, name: 'logoFile' }) ?? null;

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const removeLogo = () => {
    setValue('logoFile', null);
    setLogoPreview('');
    clearErrors('logoFile');
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!isImageUploadFile(file)) {
      setError('logoFile', { message: IMAGE_UPLOAD_FILE_ERROR });
      return;
    }
    clearErrors('logoFile');
    setValue('logoFile', file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const isAuthenticated = status === 'authenticated' && !session?.error;
  const memberships = useShopMemberships(isAuthenticated, session?.user.id);
  const membership = memberships.data?.data;
  const existingShop =
    membership?.memberRole === 'OWNER' ? membership : undefined;

  const inFlightRef = useRef(false);
  const openShopMutation = useMutation({
    mutationFn: async (input: {
      name: string;
      description: string | null;
      logoFile: File;
    }) => {
      const logoMediaId = await uploadShopLogo(input.logoFile);
      return shopControllerCreate({
        name: input.name,
        description: input.description,
        logoMediaId,
      });
    },
    meta: { skipSuccessToast: true, skipErrorToast: true },
    onSuccess: async ({ data: shop }) => {
      await queryClient.invalidateQueries({
        queryKey: shopMembershipsQueryKey,
      });
      router.push(
        `/selling/pickup?shopId=${encodeURIComponent(shop.id)}&onboarding=true`,
      );
    },
    onSettled: () => {
      inFlightRef.current = false;
    },
  });

  const slug = useMemo(() => {
    const raw = name.trim() || 'your-shop';
    return slugify(raw);
  }, [name]);

  const initials = useMemo(() => {
    const trimmed = name.trim();
    if (!trimmed) return 'HA';
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  }, [name]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(`rewear.vn/shops/${slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard error
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (inFlightRef.current || openShopMutation.isPending) return;
    inFlightRef.current = true;
    void handleSubmit(
      (values) => {
        openShopMutation.mutate({
          name: values.name,
          description: values.description || null,
          logoFile: values.logoFile,
        });
      },
      () => {
        inFlightRef.current = false;
      },
    )(event);
  };

  const stepError = openShopMutation.error
    ? getApiErrorMessage(openShopMutation.error)
    : (errors.name?.message ?? errors.description?.message ?? '');
  const logoError = errors.logoFile?.message ?? '';
  const submitting = openShopMutation.isPending;

  return {
    shopNameInputId,
    shopAboutInputId,
    register,
    name,
    description,
    stepError,
    copied,
    logoPreview,
    logoFile,
    logoError,
    removeLogo,
    handleLogoChange,
    submitting,
    isSubmitDisabled: !name.trim() || !logoFile || submitting,
    existingShop,
    slug,
    initials,
    handleCopyUrl,
    handleSubmit: onSubmit,
  };
}
