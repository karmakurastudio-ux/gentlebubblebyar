import React, { useEffect, useRef, useState } from 'react';

/**
 * Non-blocking animated tropical sunbird that renders an instant crisp inline SVG
 * perched beside the GentleBubble by AR logo (zero CLS, zero initial JS cost),
 * then dynamically upgrades to a lightweight Lottie animation once the browser is idle.
 * Strictly pointer-events: none and respects prefers-reduced-motion.
 */
export const JungleBirdLottie: React.FC = React.memo(() => {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [lottieReady, setLottieReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', handleChange);
    return () => mq.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setLottieReady(false);
      return;
    }

    let cancelled = false;
    let animInstance: { destroy: () => void } | null = null;

    const bootLottie = async () => {
      try {
        const [{ default: lottie }, { JUNGLE_BIRD_LOTTIE_DATA }] = await Promise.all([
          import('lottie-web'),
          import('../utils/jungleBirdLottieData'),
        ]);
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = '';
        const anim = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: JSON.parse(JSON.stringify(JUNGLE_BIRD_LOTTIE_DATA)),
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            progressiveLoad: true,
          },
        });
        anim.setSpeed(0.92);
        animInstance = anim;
        setLottieReady(true);
      } catch {
        // Keep the crisp static SVG sunbird gracefully if dynamic import fails
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | null = null;
    let timerId: number | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(() => {
        void bootLottie();
      }, { timeout: 1800 });
    } else {
      timerId = window.setTimeout(() => {
        void bootLottie();
      }, 1200);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      animInstance?.destroy();
    };
  }, [reducedMotion]);

  return (
    <span
      aria-hidden="true"
      data-testid="jungle-bird-lottie"
      className={`pointer-events-none select-none relative inline-flex items-center justify-center w-9 h-7 sm:w-10 sm:h-8 -ml-1 sm:-ml-0.5 -mt-1 shrink-0 ${
        reducedMotion ? '' : 'jungle-bird-flight-perch'
      }`}
    >
      {/* Instant lightweight perched SVG bird (zero CLS, shown immediately & under reduced motion) */}
      {!lottieReady && (
        <svg
          viewBox="0 0 80 64"
          width="40"
          height="32"
          className="w-full h-full pointer-events-none"
          fill="none"
        >
          <path d="M10 38 C16 34, 24 34, 30 38 C24 44, 15 44, 10 38 Z" fill="#4E7A51" />
          <ellipse cx="40" cy="36" rx="15" ry="11" fill="#F2C86B" />
          <path d="M27 32 C34 22, 49 23, 55 32 C47 36, 35 37, 27 32 Z" fill="#689B62" />
          <circle cx="54" cy="26" r="7.5" fill="#4E7A51" />
          <path d="M60 25 L69 27.5 L60 29.5 Z" fill="#B67642" />
          <circle cx="56" cy="24.5" r="1.5" fill="#FFFDF8" />
          <circle cx="56.4" cy="24.5" r="0.8" fill="#1F241E" />
        </svg>
      )}
      <span
        ref={containerRef}
        className={`block w-full h-full pointer-events-none ${lottieReady ? 'opacity-100' : 'opacity-0 absolute inset-0'}`}
      />
    </span>
  );
});

JungleBirdLottie.displayName = 'JungleBirdLottie';
