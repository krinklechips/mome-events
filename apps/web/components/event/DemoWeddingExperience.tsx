'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

import type { PublicComment, PublicEvent, PublicPhoto } from '../../lib/api/public';

const STORY_SECTIONS = [
  {
    title: 'Our Story',
    content:
      'From a rainy afternoon coffee date to this day, every small moment brought us here. We are grateful to celebrate this new chapter with everyone we love.',
    imageUrl:
      'https://images.unsplash.com/photo-1602969975150-24262038bbcb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200'
  },
  {
    title: 'The Proposal',
    content:
      'At sunset by the water, with our closest memories surrounding us, we made our promise. This celebration is a continuation of that moment.',
    imageUrl:
      'https://images.unsplash.com/photo-1696271026740-4c0c1a367f03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200'
  },
  {
    title: 'Join The Celebration',
    content:
      'Thank you for being part of our day. Please share your photos, leave your blessings, and help us keep these memories alive.',
    imageUrl:
      'https://images.unsplash.com/photo-1760669348993-54637f59b59e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200'
  }
];

const FALLBACK_GALLERY = [
  'https://images.unsplash.com/photo-1621797005674-48e0150206da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  'https://images.unsplash.com/photo-1603983856087-c175061451de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  'https://images.unsplash.com/photo-1765084379367-096c126cb3ad?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  'https://images.unsplash.com/photo-1602969975150-24262038bbcb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  'https://images.unsplash.com/photo-1696271026740-4c0c1a367f03?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
  'https://images.unsplash.com/photo-1760669348993-54637f59b59e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200'
];

const FALLBACK_BLESSINGS = [
  { authorName: 'Angelina', message: 'Wishing you both a lifetime of joy and love.' },
  { authorName: 'Grace Lim', message: 'Congratulations on your beautiful celebration.' },
  { authorName: 'Wo Chee Seng', message: 'Blessings for a happy and meaningful marriage.' }
];

const BLESSING_POSITIONS = [
  { left: '7%', top: '68%' },
  { left: '34%', top: '76%' },
  { left: '56%', top: '63%' },
  { left: '22%', top: '56%' },
  { left: '70%', top: '73%' },
  { left: '12%', top: '84%' }
];

function formatEventDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

type DemoWeddingExperienceProps = {
  event: PublicEvent;
  photos: PublicPhoto[];
  comments: PublicComment[];
  onAddPhotos: () => void;
  onViewGallery: () => void;
  onOpenPhoto: (index: number) => void;
};

export function DemoWeddingExperience({
  event,
  photos,
  comments,
  onAddPhotos,
  onViewGallery,
  onOpenPhoto
}: DemoWeddingExperienceProps) {
  const [rsvpStep, setRsvpStep] = useState<'idle' | 'contact' | 'loading' | 'success'>('idle');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpError, setRsvpError] = useState('');
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const hero = heroRef.current;
    if (!root) return;

    const target = {
      x: 0,
      y: 0,
      cursorX: window.innerWidth / 2,
      cursorY: window.innerHeight / 2,
      scroll: window.scrollY || 0
    };

    const current = {
      x: 0,
      y: 0,
      cursorX: target.cursorX,
      cursorY: target.cursorY,
      scroll: target.scroll
    };

    let frame = 0;
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

    const tick = () => {
      current.x += (target.x - current.x) * 0.085;
      current.y += (target.y - current.y) * 0.085;
      current.cursorX += (target.cursorX - current.cursorX) * 0.14;
      current.cursorY += (target.cursorY - current.cursorY) * 0.14;
      current.scroll += (target.scroll - current.scroll) * 0.11;

      root.style.setProperty('--motion-x', current.x.toFixed(4));
      root.style.setProperty('--motion-y', current.y.toFixed(4));
      root.style.setProperty('--motion-scroll', `${current.scroll.toFixed(2)}px`);
      root.style.setProperty('--motion-scroll-ratio', clamp(current.scroll / 1200, 0, 1).toFixed(4));
      root.style.setProperty('--motion-cursor-x', `${current.cursorX.toFixed(2)}px`);
      root.style.setProperty('--motion-cursor-y', `${current.cursorY.toFixed(2)}px`);

      frame = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (hero) {
        const bounds = hero.getBoundingClientRect();
        if (bounds.width && bounds.height) {
          const normalizedX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
          const normalizedY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
          target.x = clamp(normalizedX, -1, 1);
          target.y = clamp(normalizedY, -1, 1);
        }
      }

      target.cursorX = event.clientX;
      target.cursorY = event.clientY;
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const onScroll = () => {
      target.scroll = window.scrollY || 0;
      setHasScrolled(target.scroll > 90);
    };

    frame = window.requestAnimationFrame(tick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    onScroll();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const blessings = comments.length
    ? comments.slice(0, 6)
    : FALLBACK_BLESSINGS.map((item, index) => ({
        ...item,
        createdAt: `fallback-${index}`
      }));
  const galleryItems = photos.length
    ? photos.map((photo) => ({ id: photo.id, imageUrl: photo.thumbUrl || photo.originalUrl, isReal: true }))
    : FALLBACK_GALLERY.map((imageUrl, index) => ({ id: `fallback-${index}`, imageUrl, isReal: false }));

  useEffect(() => {
    if (rsvpStep !== 'loading') return;

    const timer = window.setTimeout(() => {
      setRsvpStep('success');
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [rsvpStep]);

  const handleRsvpContinue = () => {
    if (!rsvpEmail.trim() || !/^\S+@\S+\.\S+$/.test(rsvpEmail.trim())) {
      setRsvpError('Please enter a valid email.');
      return;
    }
    setRsvpError('');
    setRsvpStep('loading');
  };

  const handleRsvpSkipContact = () => {
    setRsvpError('');
    setRsvpStep('loading');
  };

  return (
    <div
      className="demo-wedding-page motion-enabled motion-reactive"
      data-testid="demo-wedding-root"
      ref={rootRef}
      style={
        {
          '--motion-x': '0',
          '--motion-y': '0',
          '--motion-scroll': '0px',
          '--motion-scroll-ratio': '0',
          '--motion-cursor-x': '50vw',
          '--motion-cursor-y': '40vh'
        } as CSSProperties
      }
    >
      <div className="demo-wedding-cursor-glow" />
      <section className="demo-wedding-hero parallax-active" data-testid="demo-wedding-hero" ref={heroRef}>
        <div className="demo-wedding-hero-media" />
        <div className="demo-wedding-hero-backdrop" />
        <div className="demo-wedding-hero-grain" />
        <div className="demo-wedding-hero-content">
          <p className="demo-wedding-eyebrow">Wedding Celebration</p>
          <h1>{event.title}</h1>
          <p className="demo-wedding-meta">{formatEventDate(event.eventDate)}</p>
          {event.hashtag ? <p className="demo-wedding-hashtag">{event.hashtag}</p> : null}
          <div className="demo-wedding-hero-actions">
            <button className="button" onClick={onAddPhotos} type="button">
              Add Photos
            </button>
            <button className="button secondary" onClick={onViewGallery} type="button">
              View Gallery
            </button>
          </div>
        </div>
        <div className={`demo-wedding-scroll-indicator ${hasScrolled ? 'hidden' : ''}`} data-testid="demo-wedding-scroll-indicator">
          <span />
        </div>
      </section>

      <section className="demo-wedding-story-stack">
        {STORY_SECTIONS.map((section, index) => (
          <div
            className="demo-wedding-story-shell is-reactive"
            key={section.title}
            style={
              {
                '--story-delay': `${index * 130}ms`,
                '--story-depth': `${(index % 2 === 0 ? 1 : -1) * (11 + index * 2)}px`
              } as CSSProperties
            }
          >
            <article className={`demo-wedding-story is-revealing ${index % 2 === 1 ? 'reverse' : ''}`}>
              <img alt={section.title} src={section.imageUrl} />
              <div className="demo-wedding-story-content">
                <h2>{section.title}</h2>
                <p>{section.content}</p>
              </div>
            </article>
          </div>
        ))}
      </section>

      <section className="demo-wedding-blessings">
        <div className="demo-wedding-blessings-head">
          <h2>Blessings & Wishes</h2>
          <p>Leave your message below and celebrate with us in real time.</p>
        </div>
        <div className="demo-wedding-blessing-layer">
          {blessings.map((comment, index) => (
            <article
              className="demo-wedding-blessing-chip is-floating"
              data-testid="demo-blessing-chip"
              key={`${comment.authorName}-${comment.createdAt}`}
              style={
                {
                  ...BLESSING_POSITIONS[index % BLESSING_POSITIONS.length],
                  '--chip-delay': `${index * 1.1}s`,
                  '--chip-duration': `${9 + (index % 3)}s`,
                  '--chip-drift': `${(index % 2 === 0 ? 1 : -1) * (12 + index * 2)}px`,
                  '--chip-react-x': `${(index % 2 === 0 ? 1 : -1) * (8 + index * 3)}px`,
                  '--chip-react-y': `${3 + index}px`
                } as CSSProperties
              }
            >
              <strong>{comment.authorName}</strong>
              <span>{comment.message}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="demo-wedding-gallery" id="gallery-section">
        <div className="demo-wedding-gallery-head">
          <h2>Photo Gallery</h2>
          <p>{galleryItems.length} moments captured</p>
        </div>
        <div className="demo-wedding-gallery-grid">
          {galleryItems.map((item, index) => (
            <div
              className="demo-wedding-gallery-shell is-reactive"
              key={item.id}
              style={
                {
                  '--gallery-depth': `${(index % 2 === 0 ? 1 : -1) * (9 + index)}px`
                } as CSSProperties
              }
            >
              <button
                className="demo-wedding-gallery-card is-revealing"
                data-testid="demo-gallery-card"
                onClick={() => {
                  if (item.isReal) {
                    onOpenPhoto(index);
                  }
                }}
                style={{ '--gallery-delay': `${index * 90}ms` } as CSSProperties}
                type="button"
              >
                <img alt={`Gallery item ${index + 1}`} src={item.imageUrl} />
                {index < 2 ? <span className="demo-wedding-gallery-pill">New</span> : null}
              </button>
            </div>
          ))}
        </div>
      </section>

      {rsvpStep === 'idle' ? (
        <section className="demo-wedding-rsvp-card">
          <p className="demo-wedding-eyebrow">RSVP</p>
          <h3>Confirm your attendance</h3>
          <p>
            We are honored to celebrate with you. RSVP details can be enabled here for the final event rollout.
          </p>
          <button
            className="button secondary"
            onClick={() => {
              setRsvpStep('contact');
            }}
            type="button"
          >
            Wedding RSVP
          </button>
        </section>
      ) : null}

      {rsvpStep === 'contact' ? (
        <section className="demo-wedding-rsvp-state-card">
          <div className="demo-wedding-rsvp-state-content">
            <h3>Almost done!</h3>
            <p>Share your contact details to receive RSVP confirmation and securely edit your response.</p>

            <label className="demo-wedding-rsvp-label" htmlFor="rsvp-email">
              Email
            </label>
            <input
              autoFocus
              className="demo-wedding-rsvp-input"
              id="rsvp-email"
              onChange={(event) => setRsvpEmail(event.target.value)}
              placeholder="you@example.com"
              type="email"
              value={rsvpEmail}
            />
            {rsvpError ? <p className="demo-wedding-rsvp-error">{rsvpError}</p> : null}

            <button className="button demo-wedding-rsvp-cta" onClick={handleRsvpContinue} type="button">
              Continue
            </button>

            <p className="demo-wedding-rsvp-disclaimer">
              By clicking “Continue” I agree to receive communications about this event only. No spam.
            </p>

            <button className="demo-wedding-rsvp-ghost" onClick={handleRsvpSkipContact} type="button">
              No, Thanks
            </button>
          </div>
        </section>
      ) : null}

      {rsvpStep === 'loading' ? (
        <section className="demo-wedding-rsvp-state-card demo-wedding-rsvp-loading">
          <div className="demo-wedding-rsvp-state-content">
            <div className="demo-wedding-loader-plane" aria-hidden="true">
              ✈
            </div>
            <h3>Sending your RSVP</h3>
            <p>Finalizing your response and updating your guest status.</p>
            <div className="demo-wedding-loader-track" role="status" />
          </div>
        </section>
      ) : null}

      {rsvpStep === 'success' ? (
        <section className="demo-wedding-rsvp-state-card demo-wedding-rsvp-success">
          <div className="demo-wedding-rsvp-state-content">
            <div className="demo-wedding-loader-plane" aria-hidden="true">
              ✈
            </div>
            <h3>Your RSVP is in</h3>
            <p>Thank you for confirming. We cannot wait to celebrate with you.</p>

            <div className="demo-wedding-rsvp-success-actions">
              <button className="button" onClick={onViewGallery} type="button">
                Browse Moments
              </button>
              <button
                className="demo-wedding-rsvp-ghost"
                onClick={() => {
                  setRsvpStep('idle');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                type="button"
              >
                Back to Website
              </button>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
