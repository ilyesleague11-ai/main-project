import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import EarthquakeOceanApocalypse from './components/EarthquakeOceanApocalypse.jsx';
import IntroSection from './components/intro/IntroSection.jsx';
import LoadingOverlay from './components/LoadingOverlay.jsx';
import WebsiteContent from './components/website/WebsiteContent.jsx';
import { scrollState } from './state/scrollState.js';
import { useDeviceProfile } from './utils/device.js';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const device = useDeviceProfile();
  const [sceneReady, setSceneReady] = useState(false);

  // Ref to the WebsiteContent reveal mask animated directly by the single IntroSection timeline
  const websiteRevealRef = useRef(null);
  const websiteHeroRef = useRef(null);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Synchronize reduced-motion preference into shared scrollState
  useEffect(() => {
    scrollState.reducedMotion = device.reducedMotion;
  }, [device.reducedMotion]);

  // Initialize Lenis smooth scrolling with native fallback and prefers-reduced-motion respect
  useEffect(() => {
    if (device.reducedMotion) {
      ScrollTrigger.refresh();
      return undefined;
    }

    let lenis;
    let tickerFn;

    try {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        smoothTouch: false,
        wheelMultiplier: 0.9,
      });

      lenis.on('scroll', ScrollTrigger.update);

      tickerFn = (time) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    } catch {
      // Fallback gracefully to native scrolling
    }

    return () => {
      if (tickerFn) gsap.ticker.remove(tickerFn);
      if (lenis) lenis.destroy();
    };
  }, [device.reducedMotion]);

  // Intro track = 1000svh (900svh scroll travel + 100svh pinned stage)
  // Reduced motion uses a gentle compact 240svh track (140svh scroll travel)
  const introTrackHeight = device.reducedMotion ? '240svh' : '1000svh';
  const bottomSpacerPadding = device.reducedMotion ? '140svh' : '900svh';

  return (
    <div className="relative w-full bg-void text-slate-100">
      <LoadingOverlay ready={sceneReady} />

      {/*
        Layout architecture:
        - WebsiteContent sits inside a sticky top-0 layer with bottom padding equal to the
          intro scroll distance (900svh). It stays mounted and locked behind the Earth from t=0,
          then begins scrolling naturally down through Before / During / After at p = 1.0 with zero jump.
        - IntroSection spans the top 1000svh above it, holding the sticky 100svh 3D Earth stage.
      */}
      <div
        className="relative w-full"
        style={{ paddingBottom: bottomSpacerPadding }}
      >
        <WebsiteContent
          revealRef={websiteRevealRef}
          heroRef={websiteHeroRef}
        />

        <IntroSection
          trackHeight={introTrackHeight}
          device={device}
          websiteRevealRef={websiteRevealRef}
          websiteHeroRef={websiteHeroRef}
          onSceneReady={handleSceneReady}
        />
      </div>
      <EarthquakeOceanApocalypse />
    </div>
    
  );
}