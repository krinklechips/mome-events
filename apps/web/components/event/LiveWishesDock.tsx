'use client';

import type { CSSProperties } from 'react';

import type { PublicComment } from '../../lib/api/public';

export function LiveWishesDock({
  comments,
  draft,
  likeCount,
  likedByDevice,
  onDraftChange,
  onSend,
  onToggleLike
}: {
  comments: PublicComment[];
  draft: string;
  likeCount: number;
  likedByDevice: boolean;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onToggleLike: () => void;
}) {
  const visibleComments = comments.slice(0, 3);

  return (
    <section className="wishes-dock wishes-dock-animated">
      <div className="wishes-dock-comments" aria-live="polite">
        {visibleComments.map((comment, index) => (
          <p className="wishes-chip is-live" key={comment.id} style={{ '--wish-delay': `${index * 120}ms` } as CSSProperties}>
            <strong>{comment.authorName}:</strong> {comment.message}
          </p>
        ))}
      </div>

      <div className="wishes-composer">
        <input
          aria-label="Write a wish"
          className="wishes-input"
          maxLength={220}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              onSend();
            }
          }}
          placeholder="Write a wish..."
          value={draft}
        />
        <button className="wishes-send-button motion-tap" onClick={onSend} type="button">
          Send
        </button>
        <button
          aria-pressed={likedByDevice}
          className={`wishes-like-button motion-tap ${likedByDevice ? 'active' : ''}`}
          onClick={onToggleLike}
          type="button"
        >
          {`Like ${likeCount}`}
        </button>
      </div>
    </section>
  );
}
