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

import { uploadShopLogo } from '@/modules/shop/api/shop-logo';
import {
  shopMembershipsQueryKey,
  useShopMemberships,
} from '@/modules/shop/hooks/use-shop-memberships';
import { getApiErrorMessage } from '@/shared/api/api-error';
import {
  IMAGE_UPLOAD_FILE_ERROR,
  isImageUploadFile,
} from '@/shared/api/media-upload';
import { shopControllerCreate } from '@/shared/api/generated/shops/shops';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function useOpenShop() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const shopNameInputId = useId();
  const shopAboutInputId = useId();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const [copied, setCopied] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [logoError, setLogoError] = useState('');

  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview('');
    setLogoError('');
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!isImageUploadFile(file)) {
      setLogoError(IMAGE_UPLOAD_FILE_ERROR);
      return;
    }
    setLogoError('');
    setLogoFile(file);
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !logoFile || inFlightRef.current) return;

    inFlightRef.current = true;
    setLogoError('');
    openShopMutation.mutate({
      name: name.trim(),
      description: description.trim() || null,
      logoFile,
    });
  };

  const stepError = openShopMutation.error
    ? getApiErrorMessage(openShopMutation.error)
    : '';
  const submitting = openShopMutation.isPending;

  return {
    shopNameInputId,
    shopAboutInputId,
    name,
    setName,
    description,
    setDescription,
    stepError,
    copied,
    logoPreview,
    logoFile,
    logoError,
    removeLogo,
    handleLogoChange,
    submitting,
    existingShop,
    slug,
    initials,
    handleCopyUrl,
    handleSubmit,
  };
}
