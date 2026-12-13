import { useMutation } from '@tanstack/react-query';

export function usePrivateReceiptPreview(getUrl: () => Promise<string>) {
  return useMutation({
    mutationFn: getUrl,
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });
}
