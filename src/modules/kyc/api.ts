import {
  shopKycControllerAdminDetail,
  shopKycControllerAdminDownload,
  shopKycControllerDecide,
  shopKycControllerDetail,
  shopKycControllerDownload,
  shopKycControllerMine,
  shopKycControllerQueue,
  shopKycControllerSubmit,
} from '@/shared/api/generated/shop-kyc/shop-kyc';
import { getImageExtension } from '@/shared/api/media-upload';
import type {
  ShopKycControllerDetail200,
  ShopKycControllerQueue200,
  ShopKycControllerSubmitBody,
} from '@/shared/api/models';
import { uploadPrivateMedia } from '@/shared/api/private-media';

export type ShopKycDetail = ShopKycControllerDetail200['data'];
type KycSummary = ShopKycControllerQueue200['data']['data'][number];

export const listAdminApplications = shopKycControllerQueue;
export const getAdminApplicationDetail = shopKycControllerAdminDetail;
export const decideAdminApplication = shopKycControllerDecide;
export const listMyApplications = shopKycControllerMine;

export function getMyApplicationDetail(shopId: string, id: string) {
  return shopKycControllerDetail(shopId, id, {
    headers: { 'X-Shop-Id': shopId },
  });
}

export function isKycAwaitingReview(application?: KycSummary | null): boolean {
  if (!application?.submittedAt) return false;
  return (
    !application.reviewedAt ||
    Date.parse(application.submittedAt) > Date.parse(application.reviewedAt)
  );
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

async function downloadDocument(ticket: {
  url: string;
  headers: Record<string, string>;
}) {
  const response = await fetch(ticket.url, {
    headers: ticket.headers,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Could not download this document.');

  const file = await response.blob();
  const extension = getImageExtension(file.type);
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = extension
    ? 'identity-document.' + extension
    : 'identity-document';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadMyKycDocument(shopId: string, id: string) {
  const { data } = await shopKycControllerDownload(shopId, id, {
    headers: { 'X-Shop-Id': shopId },
  });
  await downloadDocument(data);
}

export async function downloadAdminKycDocument(id: string) {
  const { data } = await shopKycControllerAdminDownload(id);
  await downloadDocument(data);
}
