import { createParser, debounce } from 'nuqs';

function createBoundedIntParser(min: number) {
  return createParser({
    parse(queryValue) {
      if (!/^\d+$/.test(queryValue)) return null;
      const value = Number.parseInt(queryValue, 10);
      return Number.isSafeInteger(value) && value >= min ? value : null;
    },
    serialize(value) {
      return String(value);
    },
  });
}

export const parseAsPage = createBoundedIntParser(1).withDefault(1);
export const parseAsOffset = createBoundedIntParser(0).withDefault(0);

export function searchUrlUpdateOptions(value: string | null) {
  return { limitUrlUpdates: value ? debounce(300) : undefined };
}
