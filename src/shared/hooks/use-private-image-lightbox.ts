import { useMutation } from '@tanstack/react-query';

export function usePrivateImageLightbox(
  getUrl: (id: string) => Promise<string>,
  onError?: (error: unknown) => void,
) {
  return useMutation({
    mutationFn: getUrl,
    onError,
    meta: { skipErrorToast: true, skipSuccessToast: true },
  });
}
