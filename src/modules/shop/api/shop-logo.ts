import { uploadMedia } from '@/shared/api/media-upload';

export function uploadShopLogo(file: File): Promise<string> {
  return uploadMedia(file, 'public');
}
