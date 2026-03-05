import { describe, expect, it, vi } from 'vitest';

import { processPhotoJob } from '../src/jobs/process-photo.job';

describe('processPhotoJob', () => {
  it('generates display/thumb and marks photo ready', async () => {
    const imageService = {
      generateVariants: vi.fn(async () => ({
        displayUrl: 's3://display.jpg',
        thumbUrl: 's3://thumb.jpg'
      }))
    };

    const photoRepo = {
      markReady: vi.fn(async () => undefined)
    };

    await processPhotoJob(
      {
        photoId: 'photo-1',
        objectKey: 'event-a/original.jpg'
      },
      { imageService, photoRepo }
    );

    expect(imageService.generateVariants).toHaveBeenCalledWith('event-a/original.jpg');
    expect(photoRepo.markReady).toHaveBeenCalledWith('photo-1', {
      displayUrl: 's3://display.jpg',
      thumbUrl: 's3://thumb.jpg'
    });
  });
});
