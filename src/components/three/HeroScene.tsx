import { useEffect, useRef } from 'react';
import type { Language } from '../../types/medical';

/**
 * Decorative real-time 3D hero: a handwritten prescription is scanned and the
 * findings lift off the page. Skipped when WebGL is unavailable, and drawn as a
 * single still frame when the user prefers reduced motion.
 * @param props Language used for the floating labels.
 * @returns A decorative canvas host hidden from assistive technology.
 */
export function HeroScene({ language }: { language: Language }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const probe = document.createElement('canvas');
    if (!probe.getContext('webgl2')) return;

    let disposed = false;
    let cleanup = () => {};

    void Promise.all([
      import('./createHeroScene'),
      document.fonts?.load('600 40px Caveat').catch(() => []),
    ]).then(([module]) => {
      if (!disposed) cleanup = module.createHeroScene(host, language);
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [language]);

  return <div ref={hostRef} aria-hidden="true" className="hero-scene" />;
}
