import type { ReturnLabelInput } from '@/modules/disputes/api';
import { disputeControllerCreateReturnLabel } from '@/shared/api/generated/disputes/disputes';
import { useMutation } from '@tanstack/react-query';

export function useReturnLabel(id: string, onDone: () => Promise<void>) {
  return useMutation({
    mutationFn: (input: ReturnLabelInput) =>
      disputeControllerCreateReturnLabel(id, input),
    onSuccess: onDone,
  });
}
