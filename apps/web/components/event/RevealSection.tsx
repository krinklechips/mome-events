'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export function RevealSection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={`snap-section reveal-section ${inView ? 'in-view' : ''}`} ref={ref}>
      {children}
    </section>
  );
}
