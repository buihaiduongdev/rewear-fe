import { orvalRequest } from './orval-request';

const IMAGE_EXTENSIONS: Readonly<Record<string, string>> = Object.freeze({
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
});

export const IMAGE_UPLOAD_MIME_TYPES = Object.keys(IMAGE_EXTENSIONS);

export function getImageExtension(mimeType: string): string | undefined {
  return Object.hasOwn(IMAGE_EXTENSIONS, mimeType)
    ? IMAGE_EXTENSIONS[mimeType]
    : undefined;
}

export const IMAGE_UPLOAD_FILE_ERROR = 'Choose a JPG, PNG, WebP or AVIF image.';

export function isImageUploadFile(file: File): boolean {
  return file.size > 0 && IMAGE_UPLOAD_MIME_TYPES.includes(file.type);
}

interface MediaUploadTicket {
  id: string;
  uploadUrl: string;
  method: 'PUT';
  headers: Record<string, string>;
}

export async function uploadMedia(
  file: File,
  visibility: 'public' | 'private',
): Promise<string> {
  const ticketRes = await orvalRequest<{ data: MediaUploadTicket }>({
    url: '/api/media/upload-ticket',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    data: {
      mimeType: file.type,
      sizeBytes: file.size,
      visibility,
    },
  });
  const ticket = ticketRes.data;
  const putRes = await fetch(ticket.uploadUrl, {
    method: ticket.method,
    headers: ticket.headers,
    body: file,
  });
  if (!putRes.ok) {
    throw new Error('Could not upload file to storage. Please try again.');
  }
  return ticket.id;
}
