import { processPhotoJob } from './jobs/process-photo.job';
import { imageService } from './services/image.service';

async function main() {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const payload = process.env.WORKER_TEST_OBJECT_KEY
    ? { photoId: 'dev-photo', objectKey: process.env.WORKER_TEST_OBJECT_KEY }
    : null;

  if (payload) {
    await processPhotoJob(payload, {
      imageService,
      photoRepo: {
        async markReady(photoId, variants) {
          console.log('photo ready', photoId, variants);
        }
      }
    });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
