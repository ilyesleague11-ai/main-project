import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { resetScrollState, scrollState } from '../../state/scrollState.js';
import EarthScene from '../scene/EarthScene.jsx';

gsap.registerPlugin(ScrollTrigger);

export default function IntroSection({
  trackHeight,
  device,
  websiteRevealRef,
  websiteHeroRef,
  onSceneReady,
}) {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const openingTextRef = useRef(null);
  const fractureTextRef = useRef(null);
  const veilLeftRef = useRef(null);
  const veilRightRef = useRef(null);
  const scrollHintRef = useRef(null);

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return undefined;

    resetScrollState();

    const ctx = gsap.context(() => {
      const revealEl = websiteRevealRef?.current;
      const heroEl = websiteHeroRef?.current;

      // Initial deterministic DOM state at p = 0
      if (revealEl) {
        gsap.set(revealEl, {
          clipPath: 'inset(0% 50% 0% 50%)',
          opacity: 0,
          scale: 0.96,
        });
      }
      if (heroEl) {
        gsap.set(heroEl, { opacity: 0, y: 24 });
      }
      gsap.set(openingTextRef.current, { opacity: 1, y: 0 });
      gsap.set(fractureTextRef.current, { opacity: 0, y: 14 });
      gsap.set(canvasWrapRef.current, { opacity: 1 });
      gsap.set([veilLeftRef.current, veilRightRef.current], { opacity: 0 });

      // Single coordinated master timeline mapped cleanly to p ∈ [0, 1] (duration = 1.0)
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: trackEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: device.reducedMotion ? 0.4 : 1.15,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            scrollState.progress = self.progress;
          },
        },
      });

      // Keep timeline length anchored at exactly 1.0 so positions match scroll percentages 1:1
      tl.to({}, { duration: 1 }, 0);

      // ------------------------------------------------------------------
      // 0% – 15%: Intact Earth floats and rotates slowly; opening title holds
      // ------------------------------------------------------------------
      tl.to(
        scrollHintRef.current,
        { opacity: 0, y: -8, duration: 0.08, ease: 'power1.out' },
        0.04
      );

      tl.to(
        openingTextRef.current,
        { opacity: 0, y: -22, duration: 0.11, ease: 'power2.inOut' },
        0.10
      );

      // ------------------------------------------------------------------
      // 15% – 30%: First vertical fracture forms through the center
      // ------------------------------------------------------------------
      tl.to(
        scrollState,
        { crackProgress: 0.42, crackGlow: 0.55, duration: 0.15, ease: 'power1.inOut' },
        0.15
      );

      // ------------------------------------------------------------------
      // 30% – 50%: Crack spreads pole-to-pole; subtle seismic vibration & fracture copy
      // ------------------------------------------------------------------
      tl.to(
        scrollState,
        { crackProgress: 1.0, crackGlow: 1.0, duration: 0.20, ease: 'power2.inOut' },
        0.30
      );

      if (!device.reducedMotion) {
        // Build subtle tremor into peak tension just before separation, then damp out
        tl.to(
          scrollState,
          { shake: 1.0, duration: 0.14, ease: 'power2.in' },
          0.32
        ).to(
          scrollState,
          { shake: 0.0, duration: 0.08, ease: 'power2.out' },
          0.46
        );
      }

      tl.to(
        fractureTextRef.current,
        { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' },
        0.33
      ).to(
        fractureTextRef.current,
        { opacity: 0, y: -14, duration: 0.08, ease: 'power2.in' },
        0.47
      );

      // ------------------------------------------------------------------
      // 50% – 75%: Earth splits into exactly two curved halves & begins opening
      // ------------------------------------------------------------------
      tl.to(
        scrollState,
        { split: 0.46, duration: 0.25, ease: 'power2.inOut' },
        0.50
      );

      tl.to(
        scrollState,
        { crackGlow: 0.42, duration: 0.25, ease: 'power1.out' },
        0.55
      );

      // Soft glowing atmospheric edge veils flanking the opening gap
      tl.to(
        [veilLeftRef.current, veilRightRef.current],
        { opacity: 0.65, duration: 0.12, ease: 'power1.out' },
        0.52
      ).to(
        [veilLeftRef.current, veilRightRef.current],
        { opacity: 0, duration: 0.18, ease: 'power2.in' },
        0.74
      );

      // Progressively reveal real website underneath from center slit outward
      if (revealEl) {
        tl.to(
          revealEl,
          {
            clipPath: 'inset(0% 24% 0% 24%)',
            opacity: 0.85,
            scale: 0.985,
            duration: 0.25,
            ease: 'power2.inOut',
          },
          0.52
        );
      }

      // ------------------------------------------------------------------
      // 75% – 92%: Halves glide outward toward edges; full website uncovered
      // ------------------------------------------------------------------
      tl.to(
        scrollState,
        { split: 1.0, crackGlow: 0.0, starOpacity: 0.0, duration: 0.17, ease: 'power2.out' },
        0.75
      );

      if (revealEl) {
        tl.to(
          revealEl,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            scale: 1,
            duration: 0.17,
            ease: 'power2.out',
          },
          0.75
        );
      }

      if (heroEl) {
        tl.to(
          heroEl,
          { opacity: 1, y: 0, duration: 0.15, ease: 'power2.out' },
          0.76
        );
      }

      // ------------------------------------------------------------------
      // 92% – 100%: Earth exits viewing area completely; 3D foreground clears
      // ------------------------------------------------------------------
      tl.to(
        scrollState,
        { canvasOpacity: 0.0, duration: 0.08, ease: 'power1.out' },
        0.92
      );

      tl.to(
        canvasWrapRef.current,
        { opacity: 0, duration: 0.08, ease: 'power1.out' },
        0.92
      );
    }, trackRef);

    return () => {
      ctx.revert();
    };
  }, [device.reducedMotion, websiteRevealRef, websiteHeroRef]);

  return (
    <section
      ref={trackRef}
      aria-label="Cinematic Earth introduction"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 w-full"
      style={{ height: trackHeight }}
    >
      {/* Sticky full-screen cinematic stage */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden"
      >
        {/* Foreground 3D Earth Canvas Layer */}
        <div
          ref={canvasWrapRef}
          className="absolute inset-0 h-full w-full will-change-transform"
        >
          <EarthScene device={device} onReady={onSceneReady} />

          {/* Subtle atmospheric vignette & restrained film grain */}
          <div className="cinema-vignette pointer-events-none absolute inset-0" />
          <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.045] mix-blend-screen" />

          {/* Subtle atmospheric edge veils accenting the opening split */}
          <div
            ref={veilLeftRef}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#02040a]/90 via-sky-500/5 to-transparent"
          />
          <div
            ref={veilRightRef}
            className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#02040a]/90 via-sky-500/5 to-transparent"
          />
        </div>

        {/* Opening Typography (0% – 18%) */}
        <div
          ref={openingTextRef}
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-6 py-12 text-center sm:py-16"
        >
          <p className="text-[10px] font-normal uppercase tracking-cinema text-sky-200/75 sm:text-xs">
            ONE PLANET. ONE SHARED HOME.
          </p>

          <div className="flex flex-col items-center">
            <h1 className="font-display text-5xl font-light tracking-[0.34em] text-white/95 drop-shadow-[0_4px_32px_rgba(0,0,0,0.85)] sm:text-7xl md:text-8xl">
              EARTH
            </h1>
            <p className="mt-4 text-xs font-light tracking-wideplus text-slate-300/80 sm:text-sm">
              Everything is connected.
            </p>
          </div>

          <div
            ref={scrollHintRef}
            className="flex flex-col items-center gap-2 text-[11px] font-light tracking-wideplus text-slate-400/80"
          >
            <span className="uppercase">Scroll</span>
            <span className="h-7 w-px bg-gradient-to-b from-sky-300/70 to-transparent" />
          </div>
        </div>

        {/* Fracture Beat Typography (33% – 52%) */}
        <div
          ref={fractureTextRef}
          className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-center px-6 text-center sm:bottom-20"
        >
          <p className="font-display text-xl font-light tracking-[0.16em] text-slate-100/90 drop-shadow-[0_2px_20px_rgba(0,0,0,0.9)] sm:text-3xl">
            A fracture changes everything.
          </p>
        </div>
      </div>
    </section>
  );
}