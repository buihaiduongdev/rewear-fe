import type { ShopControllerFindAll200DataDataItem } from '@/shared/api/models';

type ShopListItem = ShopControllerFindAll200DataDataItem;

export function getPublicShopListItems(
  result: ShopListItem[] | { data: ShopListItem[] } | undefined,
): ShopListItem[] {
  return Array.isArray(result) ? result : (result?.data ?? []);
}
