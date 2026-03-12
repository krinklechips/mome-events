import { resolveTheme, ThemeKey } from '@mome/shared';

import type { PublicComment, PublicEvent, PublicPhoto } from './api/public';

export type DemoPreviewPayload = {
  event: PublicEvent;
  photos: PublicPhoto[];
  comments: PublicComment[];
};

const DEMO_PREVIEW_SLUGS = new Set(['preview-wedding', 'demo-wedding-user-app']);

const DEMO_PHOTOS: PublicPhoto[] = [
  {
    id: 'demo_photo_1',
    originalUrl:
      'https://images.unsplash.com/photo-1621797005674-48e0150206da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    thumbUrl:
      'https://images.unsplash.com/photo-1621797005674-48e0150206da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=700',
    createdAt: '2026-03-04T08:11:00.000Z',
    status: 'READY',
    isNew: true
  },
  {
    id: 'demo_photo_2',
    originalUrl:
      'https://images.unsplash.com/photo-1603983856087-c175061451de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    thumbUrl:
      'https://images.unsplash.com/photo-1603983856087-c175061451de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=700',
    createdAt: '2026-03-04T09:22:00.000Z',
    status: 'READY',
    isNew: false
  },
  {
    id: 'demo_photo_3',
    originalUrl:
      'https://images.unsplash.com/photo-1765084379367-096c126cb3ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    thumbUrl:
      'https://images.unsplash.com/photo-1765084379367-096c126cb3ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=700',
    createdAt: '2026-03-05T11:45:00.000Z',
    status: 'READY',
    isNew: true
  }
];

const DEMO_COMMENTS: PublicComment[] = [
  {
    id: 'demo_comment_1',
    authorName: 'Angelina',
    message: 'Wishing you both a lifetime of joy and love.',
    createdAt: '2026-03-05T12:10:00.000Z'
  },
  {
    id: 'demo_comment_2',
    authorName: 'Grace Lim',
    message: 'Congratulations on your beautiful celebration.',
    createdAt: '2026-03-05T12:40:00.000Z'
  },
  {
    id: 'demo_comment_3',
    authorName: 'Wo Chee Seng',
    message: 'Blessings for a happy and meaningful marriage.',
    createdAt: '2026-03-05T13:05:00.000Z'
  }
];

function buildDemoEvent(slug: string): PublicEvent {
  return {
    id: `demo_event_${slug}`,
    slug,
    title: 'Emma & James',
    eventDate: '2026-06-15T00:00:00.000Z',
    hashtag: '#EmmaJames2026',
    photoCount: DEMO_PHOTOS.length,
    expiresAt: '2026-12-31T00:00:00.000Z',
    uploadEnabled: false,
    themeKey: ThemeKey.WEDDING_ELEGANT,
    effectiveTheme: resolveTheme(ThemeKey.WEDDING_ELEGANT),
    likeCount: 127,
    likedByDevice: false
  };
}

export function getDemoPreview(slug: string): DemoPreviewPayload | null {
  if (!DEMO_PREVIEW_SLUGS.has(slug)) {
    return null;
  }

  return {
    event: buildDemoEvent(slug),
    photos: DEMO_PHOTOS,
    comments: DEMO_COMMENTS
  };
}
