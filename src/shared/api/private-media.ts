import { uploadMedia } from './media-upload';

export function uploadPrivateMedia(file: File): Promise<string> {
  return uploadMedia(file, 'private');
}
