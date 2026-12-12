import {
  createReturnLabel,
  type ReturnLabelInput,
} from '@/modules/disputes/api';
import { useMutation } from '@tanstack/react-query';

export function useReturnLabel(id: string, onDone: () => Promise<void>) {
  return useMutation({
    mutationFn: (input: ReturnLabelInput) => createReturnLabel(id, input),
    onSuccess: onDone,
  });
}
