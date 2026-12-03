/**
 * Mutable animation state updated directly by the single GSAP ScrollTrigger timeline.
 * Three.js components read these values inside useFrame without triggering React re-renders.
 */
export const scrollState = {
  progress: 0,       // Master normalized scroll progress [0..1]
  crackProgress: 0,  // Fracture propagation from center toward poles [0..1]
  crackGlow: 0,      // Internal fissure glow intensity [0..1]
  shake: 0,          // Micro-vibration amplitude during pre-split tension [0..1]
  split: 0,          // Outward separation of the two Earth halves [0..1]
  reveal: 0,         // Website unmasking progress [0..1]
  starOpacity: 1,    // Starfield opacity fade as website clears [1..0]
  canvasOpacity: 1,  // Foreground 3D stage opacity [1..0]
  reducedMotion: false,
};

export function resetScrollState() {
  scrollState.progress = 0;
  scrollState.crackProgress = 0;
  scrollState.crackGlow = 0;
  scrollState.shake = 0;
  scrollState.split = 0;
  scrollState.reveal = 0;
  scrollState.starOpacity = 1;
  scrollState.canvasOpacity = 1;
}