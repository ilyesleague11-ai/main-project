import AfterSection from './AfterSection.jsx';
import BeforeSection from './BeforeSection.jsx';
import DuringSection from './DuringSection.jsx';

export default function WebsiteContent({ revealRef, heroRef }) {
  return (
    <div className="sticky top-0 z-10 w-full">
      {/*
        Reveal wrapper:
        Mounted from t=0 behind the 3D Earth.
        GSAP progressively opens clipPath from inset(0% 50% 0% 50%) to inset(0% 0% 0% 0%)
        in exact lockstep with the outward separation of the two Earth halves.
      */}
      <main
        ref={revealRef}
        className="relative min-h-screen w-full bg-gradient-to-b from-[#040a16] via-[#060e1e] to-[#02050c] text-slate-100 will-change-transform"
      >
        {/* Minimal editorial navigation bar */}
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7 sm:px-10">
          <span className="font-display text-lg tracking-[0.28em] text-white">
            EARTH
          </span>
          <nav className="hidden items-center gap-8 text-xs font-light uppercase tracking-wideplus text-slate-400 sm:flex">
            <a href="#before" className="transition-colors hover:text-white">
              Before
            </a>
            <a href="#during" className="transition-colors hover:text-white">
              During
            </a>
            <a href="#after" className="transition-colors hover:text-white">
              After
            </a>
          </nav>
        </header>

        {/* Final Reveal Hero (uncovered directly between the separating halves at 75% – 100%) */}
        <section className="relative flex min-h-[calc(100svh-84px)] flex-col items-center justify-center px-6 pb-20 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-72 w-72 -translate-y-1/2 rounded-full bg-sky-500/10 blur-[120px] sm:h-96 sm:w-96"
          />

          <div ref={heroRef} className="max-w-4xl">
            <p className="text-[11px] font-normal uppercase tracking-cinema text-sky-300/80">
              Planetary Chronicle
            </p>
            <h2 className="mt-6 font-display text-4xl font-light leading-[1.12] tracking-[0.14em] text-white sm:text-6xl md:text-7xl">
              THE WORLD IS IN OUR HANDS.
            </h2>
            <p className="mx-auto mt-7 max-w-xl text-sm font-light leading-relaxed text-slate-300/80 sm:text-base">
              Every atmosphere, ocean current, and fault line binds us to one fragile sphere.
              Explore the turning points that define what comes next.
            </p>
          </div>

          <a
            href="#before"
            className="mt-14 inline-flex items-center gap-2 text-xs font-light tracking-wideplus text-sky-200/80 transition-colors hover:text-white"
          >
            <span>Scroll to explore ↓</span>
          </a>
        </section>

        {/* Core Website Sections */}
        <div className="mx-auto max-w-6xl space-y-24 px-6 pb-32 sm:space-y-32 sm:px-10">
          <BeforeSection />
          <DuringSection />
          <AfterSection />
        </div>
      </main>
    </div>
  );
}