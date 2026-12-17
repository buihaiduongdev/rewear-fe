import {
  shopKycControllerAdminDownload,
  shopKycControllerDetail,
  shopKycControllerDownload,
  shopKycControllerSubmit,
} from '@/shared/api/generated/shop-kyc/shop-kyc';
import type {
  ShopKycControllerDetail200,
  ShopKycControllerQueue200,
  ShopKycControllerSubmitBody,
} from '@/shared/api/models';
import { uploadPrivateMedia } from '@/shared/api/private-media';
import { isAxiosError } from 'axios';

export type ShopKycDetail = ShopKycControllerDetail200['data'];
type KycSummary = ShopKycControllerQueue200['data']['data'][number];

export async function getMyApplicationDetail(
  shopId: string,
  signal?: AbortSignal,
) {
  try {
    const { data } = await shopKycControllerDetail(shopId, {
      headers: { 'X-Shop-Id': shopId },
      signal,
    });
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export function isKycAwaitingReview(application?: KycSummary | null): boolean {
  return Boolean(application?.submittedAt && !application.reviewedAt);
}

export async function submitShopKyc(
  shopId: string,
  identity: ShopKycControllerSubmitBody['identity'],
  front: File,
  back: File,
) {
  const [frontMediaId, backMediaId] = await Promise.all([
    uploadPrivateMedia(front),
    uploadPrivateMedia(back),
  ]);
  const response = await shopKycControllerSubmit(
    shopId,
    { identity, frontMediaId, backMediaId },
    { headers: { 'Content-Type': 'application/json', 'X-Shop-Id': shopId } },
  );
  if (!response.data?.submittedAt) {
    throw new Error('The server did not confirm the KYC submission.');
  }
  return response;
}

export async function getMyKycDocumentUrl(shopId: string, id: string) {
  const { data } = await shopKycControllerDownload(shopId, id, {
    headers: { 'X-Shop-Id': shopId },
  });
  return data.url;
}

export async function getAdminKycDocumentUrl(id: string) {
  const { data } = await shopKycControllerAdminDownload(id);
  return data.url;
}
