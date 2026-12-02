import type { ShopControllerFindAll200DataItem } from '@/shared/api/models';

type ShopListItem = ShopControllerFindAll200DataItem;

export function getPublicShopListItems(
  result: ShopListItem[] | { data: ShopListItem[] } | undefined,
): ShopListItem[] {
  return Array.isArray(result) ? result : (result?.data ?? []);
}
