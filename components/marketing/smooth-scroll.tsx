'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Eases mouse wheel scrolling. Touch and trackpad momentum stay native, and
 * Lenis turns itself off when the visitor asks for reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    return () => lenis.destroy();
  }, []);

  return null;
}
