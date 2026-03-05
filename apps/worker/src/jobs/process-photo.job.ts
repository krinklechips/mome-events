import type { ImageService } from '../services/image.service';

export type ProcessPhotoPayload = {
  photoId: string;
  objectKey: string;
};

export type PhotoRepo = {
  markReady: (photoId: string, variants: { displayUrl: string; thumbUrl: string }) => Promise<void>;
};

export async function processPhotoJob(
  payload: ProcessPhotoPayload,
  deps: {
    imageService: ImageService;
    photoRepo: PhotoRepo;
  }
) {
  const variants = await deps.imageService.generateVariants(payload.objectKey);
  await deps.photoRepo.markReady(payload.photoId, variants);
}
