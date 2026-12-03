import { useEffect, useState } from 'react';

export function getInitialDeviceProfile() {
  if (typeof window === 'undefined') {
    return { isMobile: false, reducedMotion: false, dpr: [1, 2] };
  }

  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const maxDpr = isMobile ? 1.5 : 2;

  return {
    isMobile,
    reducedMotion,
    dpr: [1, Math.min(window.devicePixelRatio || 1, maxDpr)],
  };
}

export function useDeviceProfile() {
  const [profile, setProfile] = useState(getInitialDeviceProfile);

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 768px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      const isMobile = mobileQuery.matches;
      const reducedMotion = motionQuery.matches;
      const maxDpr = isMobile ? 1.5 : 2;
      setProfile({
        isMobile,
        reducedMotion,
        dpr: [1, Math.min(window.devicePixelRatio || 1, maxDpr)],
      });
    };

    mobileQuery.addEventListener('change', update);
    motionQuery.addEventListener('change', update);
    return () => {
      mobileQuery.removeEventListener('change', update);
      motionQuery.removeEventListener('change', update);
    };
  }, []);

  return profile;
}