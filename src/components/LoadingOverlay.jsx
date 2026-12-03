import React, { useEffect, useState } from 'react';

export default function LoadingOverlay({ ready }) {
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(() => setUnmounted(true), 700);
    return () => window.clearTimeout(timer);
  }, [ready]);

  if (unmounted) return null;

  return (
    <div
      aria-hidden={ready}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-void transition-opacity duration-700 ease-out ${
        ready ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative h-12 w-12">
        <div className="absolute inset-0 rounded-full border border-sky-400/20" />
        <div className="absolute inset-0 animate-spin rounded-full border-t border-sky-300/80" />
      </div>
      <p className="mt-6 text-[11px] font-light uppercase tracking-cinema text-slate-400">
        Initializing Orbital View
      </p>
    </div>
  );
}