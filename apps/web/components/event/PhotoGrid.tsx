import type { PublicPhoto } from '../../lib/api/public';
import { PhotoCard } from './PhotoCard';

export function PhotoGrid({
  photos,
  lastSeenAt,
  onOpenPhoto
}: {
  photos: PublicPhoto[];
  lastSeenAt: string | null;
  onOpenPhoto: (index: number) => void;
}) {
  const lastSeenTime = lastSeenAt ? new Date(lastSeenAt).getTime() : 0;

  return (
    <div className="grid">
      {photos.map((photo, index) => {
        const isNew = photo.isNew ?? new Date(photo.createdAt).getTime() > lastSeenTime;
        return <PhotoCard index={index} isNew={isNew} key={photo.id} onOpen={() => onOpenPhoto(index)} photo={photo} />;
      })}
    </div>
  );
}
