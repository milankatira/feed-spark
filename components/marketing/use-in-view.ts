'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * True until the browser proves the element is still below the fold, so the
 * server HTML and no-JavaScript visitors always get the finished content.
 */
export function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;

    setInView(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also reveal anything already scrolled past, such as after a jump.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}
