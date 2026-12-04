// EarthquakeOceanApocalypse.jsx
// deps: react three @react-three/fiber @react-three/drei gsap  (+ tailwindcss)
// Usage: <EarthquakeOceanApocalypse />  — pins itself for ~900vh of scroll.
// Everything is procedural (no texture files). All visuals are a pure function of
// scroll progress `p`, so scrolling backward reverses every effect.
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

/* ───────────────────────── shared GLSL ───────────────────────── */
const COMMON = /* glsl */ `
uniform float uTime,uQuake,uReach,uCur,uTurb,uWave,uStorm,uFlood,uP;
uniform vec3 uSun,uEpi; uniform vec3 uV[4]; uniform vec3 uS[3];
varying vec3 vN; varying vec3 vVN; varying vec3 vWP;
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float height(vec3 n){return fbm(n*1.9+3.7)*.8+fbm(n*5.)*.2;}
float seaT(){return .54+uFlood*.11;}            // sea level rises with flood
float lit(vec3 n){return smoothstep(-.12,.35,dot(n,normalize(uSun)));}
float dist(vec3 n,vec3 c){return acos(clamp(dot(n,c),-1.,1.));}
float arms(vec3 n,vec3 c,float k,float sp){
 vec3 u=normalize(cross(c,vec3(.1,1.,.2)));vec3 v=cross(c,u);
 float a=atan(dot(n,v),dot(n,u));return sin(a*3.+dist(n,c)*k-uTime*sp)*.5+.5;}
`;
const VERT = /* glsl */ `void main(){vN=normalize(position);vVN=normalize(normalMatrix*normal);
 vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

const mat = (U, frag, o = {}) => new THREE.ShaderMaterial({
  uniforms: { ...U }, vertexShader: COMMON + (o.vert || VERT), fragmentShader: COMMON + frag,
  transparent: !o.opaque, depthWrite: !!o.opaque, side: o.side ?? THREE.FrontSide,
  blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
});
function Shell({ U, r, frag, o, order = 1, seg = 96 }) {
  const m = useMemo(() => mat(U, frag, o), []);
  return (<mesh renderOrder={order}><sphereGeometry args={[r, seg, seg]} /><primitive object={m} attach="material" /></mesh>);
}

/* ───────────────────────── planet & layers ───────────────────────── */
function EarthModel({ U }) {
  const vert = `void main(){vN=normalize(position);vVN=normalize(normalMatrix*normal);
   vec3 p=position+vN*(vn(position*45.+uTime*40.)-.5)*.008*uQuake;   // tectonic tremor
   vec4 w=modelMatrix*vec4(p,1.);vWP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const frag = `void main(){vec3 n=normalize(vN);float h=height(n);
   vec3 land=mix(vec3(.15,.18,.12),vec3(.34,.30,.24),smoothstep(.54,.68,h));
   land=mix(land,vec3(.62,.64,.66),max(smoothstep(.68,.76,h),smoothstep(.82,.97,abs(n.y))));
   vec3 c=mix(vec3(.01,.05,.08),land,smoothstep(.535,.545,h));
   c*=.85+.3*vn(n*60.)*smoothstep(.54,.6,h);
   c=mix(c,vec3(.25,.22,.2),uQuake*.15);
   gl_FragColor=vec4(c*(.03+lit(n)),1.);}`;
  return <Shell U={U} r={1} frag={frag} o={{ vert, opaque: true }} order={0} seg={128} />;
}

function GlobalOcean({ U }) {
  const vert = `varying float vW;
   void main(){vec3 n=normalize(position);
    float w=(vn(n*16.+uTime*.7)-.5)*.010*uTurb+(vn(n*6.-uTime*.35)-.5)*.022*uTurb*uTurb;
    vW=w;vN=n;vVN=n;vec4 wp=modelMatrix*vec4(n*(1.004+uFlood*.02+w),1.);
    vWP=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}`;
  const frag = `varying float vW;
   void main(){vec3 n=normalize(vN);float h=height(n),t=seaT();if(h>t)discard;
    vec3 w1=vec3(fbm(n*3.+uTime*.04),fbm(n*3.+4.+uTime*.05),fbm(n*3.+9.));
    float cur=fbm(n*4.+(w1-.5)*uTurb*5.+vec3(0.,uTime*.05,0.));
    float band=pow(abs(sin(cur*26.)),4.);
    vec3 base=mix(vec3(.008,.05,.09),vec3(.02,.16,.2),cur);
    base=mix(base,vec3(.05,.22,.24),smoothstep(.47,t,h)*.7);
    base+=vec3(.05,.11,.13)*band*uCur;
    float f=smoothstep(.6,.78,fbm(n*16.+w1*4.-uTime*.12)+band*.08)*smoothstep(.25,.9,uTurb);
    f+=smoothstep(.004,.02,vW)*uTurb*.5+(1.-smoothstep(0.,.02,t-h))*.6;f=clamp(f,0.,1.);
    vec3 N=normalize(n+(w1-.5)*.25*uTurb),L=normalize(uSun),V=normalize(cameraPosition-vWP);
    float spec=pow(max(dot(reflect(-L,N),V),0.),70.)*(1.-f);
    vec3 col=mix(base,vec3(.82,.88,.9),f*.85);
    col=col*(.03+lit(n))+vec3(.8,.9,1.)*spec*.7*lit(n);
    col=mix(col,vec3(dot(col,vec3(.33)))*vec3(.9,1.,1.05),uP*.35);
    gl_FragColor=vec4(col,1.);}`;
  return <Shell U={U} r={1} frag={frag} o={{ vert, opaque: true }} order={1} seg={192} />;
}

const WATER = `float h=height(n),t=seaT();float water=1.-smoothstep(t-.004,t+.004,h);`;

function TectonicEffects({ U }) {            // glowing fault lines spreading from the epicentre
  const frag = `void main(){vec3 n=normalize(vN);
   float f=pow(1.-abs(fbm(n*3.2+11.)*2.-1.),28.);
   float d=dist(n,uEpi),reach=1.-smoothstep(uReach-.6,uReach,d);
   float pulse=.6+.4*sin(uTime*9.+d*14.);
   gl_FragColor=vec4(vec3(1.,.5,.2)*f*reach*pulse*2.2,f*reach*uQuake);}`;
  return <Shell U={U} r={1.0055} frag={frag} o={{ add: true }} order={3} />;
}

function SeismicActivity({ U }) {            // expanding shockwave rings
  const frag = `void main(){vec3 n=normalize(vN);float d=dist(n,uEpi),a=0.;
   for(int i=0;i<3;i++){float r=fract(uTime*.07+float(i)/3.)*uReach;
    a+=exp(-pow((d-r)*16.,2.))*(1.-r/max(uReach,.01));}
   a*=uQuake*smoothstep(0.,.1,uReach);
   gl_FragColor=vec4(vec3(.7,.9,1.)*a*.9,a*.8);}`;
  return <Shell U={U} r={1.0075} frag={frag} o={{ add: true }} order={4} />;
}

function OceanCurrents({ U }) {              // counter-rotating gyres over open water
  const frag = `void main(){vec3 n=normalize(vN);${WATER}float a=0.;
   for(int i=0;i<4;i++){float r=dist(n,uV[i]);float s=arms(n,uV[i],22.,(i%2==0)?1.1:-1.3);
    a+=pow(s,3.)*exp(-r*r*5.);}
   a*=water*uCur*.4;gl_FragColor=vec4(vec3(.45,.85,.9)*a,a);}`;
  return <Shell U={U} r={1.0085 } frag={frag} o={{ add: true }} order={5} />;
}

function PlanetaryWaves({ U }) {             // ocean-basin-scale wave trains
  const frag = `void main(){vec3 n=normalize(vN);${WATER}float a=0.;
   for(int k=0;k<2;k++){vec3 c=k==0?uEpi:-uEpi;float d=dist(n,c);
    float s=pow(sin(d*34.-uTime*3.+vn(n*4.)*3.)*.5+.5,6.);
    a+=s*(1.-smoothstep(uWave*3.2-.5,uWave*3.2,d))*(1.-d/3.3);}
   a*=water*uWave*.45;gl_FragColor=vec4(vec3(.8,.92,.95)*a,a);}`;
  return <Shell U={U} r={1.0095} frag={frag} o={{ add: true }} order={6} />;
}

function FloodedContinents({ U }) {          // murky inundation + advancing surge line
  const frag = `void main(){vec3 n=normalize(vN);float h=height(n),t=seaT();
   float wob=(fbm(n*30.+uTime*.2)-.5)*.02;
   float flooded=smoothstep(.535,.55,h)*(1.-smoothstep(t-.012,t,h));
   float edge=exp(-pow((h-t+wob)*45.,2.));
   vec3 c=mix(vec3(.10,.14,.12),vec3(.85,.9,.9),edge);
   float a=(flooded*.5+edge*.8)*uFlood*lit(n);
   gl_FragColor=vec4(c,a);}`;
  return <Shell U={U} r={1.0125} frag={frag} order={7} />;
}

function StormSystems({ U }) {               // global cloud deck + spiral cyclones
  const frag = `void main(){vec3 n=normalize(vN);
   float d=fbm(n*4.+vec3(uTime*.01,0.,uTime*.015))*.9;
   float storm=0.;
   for(int i=0;i<3;i++){float r=dist(n,uS[i]);
    storm+=(.35+.65*arms(n,uS[i],14.,.6))*exp(-r*r*3.5);}
   d+=storm*uStorm*.7;
   float a=smoothstep(.52,.85,d)*(.45+.45*uStorm);
   vec3 c=mix(vec3(.85,.88,.9),vec3(.30,.33,.38),clamp(storm*uStorm,0.,1.));
   gl_FragColor=vec4(c*(.04+lit(n)),a);}`;
  return <Shell U={U} r={1.022} frag={frag} order={8} />;
}

function Atmosphere({ U }) {
  const rim = (back) => `void main(){vec3 vn_=normalize(vVN);
   float i=${back ? "pow(max(.72-dot(vn_,vec3(0.,0.,1.)),0.),3.)*3." : "pow(1.-abs(dot(vn_,vec3(0.,0.,1.))),3.)*.55"};
   float L=smoothstep(-.35,.5,dot(normalize(vN),normalize(uSun)));
   vec3 c=mix(vec3(.25,.5,.9),vec3(.35,.42,.5),uP*.7);
   gl_FragColor=vec4(c*i*L,i*L);}`;
  return (<>
    <Shell U={U} r={1.13} frag={rim(true)} o={{ add: true, side: THREE.BackSide }} order={9} />
    <Shell U={U} r={1.03} frag={rim(false)} o={{ add: true }} order={10} />
  </>);
}

/* ───────────────────────── camera ───────────────────────── */
// [progress, distance, azimuth, elevation] — epicentre sits near azimuth 0
const KEYS = [[0, 7, -.7, .12], [.15, 3.9, -.2, .12], [.3, 3.2, .9, .25], [.45, 2.6, 2, .1],
  [.65, 2.7, 3.1, .3], [.85, 3.7, 4.2, .15], [1, 6.4, 4.9, .25]];
function CinematicCamera({ sim, U }) {
  useFrame(({ camera, clock }) => {
    const p = sim.p; let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = ss(a[0], b[0], p);
    const L = (k) => a[k] + (b[k] - a[k]) * t;
    const d = L(1), az = L(2), el = L(3), s = U.uQuake.value * (1 - U.uFlood.value) * .012, T = clock.elapsedTime;
    camera.position.set(Math.sin(az) * Math.cos(el) * d + Math.sin(T * 47) * s, Math.sin(el) * d + Math.cos(T * 53) * s,
      Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/* ───────────────────────── scene + driver ───────────────────────── */
function Scene({ sim }) {
  const U = useMemo(() => ({
    uTime: { value: 0 }, uQuake: { value: 0 }, uReach: { value: 0 }, uCur: { value: 0 }, uTurb: { value: 0 },
    uWave: { value: 0 }, uStorm: { value: 0 }, uFlood: { value: 0 }, uP: { value: 0 },
    uSun: { value: V3(5, 2, 3) }, uEpi: { value: V3(.18, .15, .97) },
    uV: { value: [V3(.9, .2, .4), V3(-.5, .1, .85), V3(-.8, -.3, -.5), V3(.2, -.5, -.85)] },
    uS: { value: [V3(.3, .5, .8), V3(-.7, -.2, .7), V3(.8, -.3, -.5)] },
  }), []);
  useFrame(({ clock }, dt) => {                       // eased scroll → all effect strengths
    sim.p += (sim.t - sim.p) * (1 - Math.exp(-dt * 4)); const p = sim.p;
    U.uTime.value = clock.elapsedTime; U.uP.value = p;
    U.uQuake.value = ss(0, .12, p) * (1 - .5 * ss(.55, .9, p));
    U.uReach.value = ss(.02, .4, p) * 3;
    U.uCur.value = ss(.28, .5, p); U.uTurb.value = ss(.3, .65, p);
    U.uWave.value = ss(.42, .7, p) * (1 - .3 * ss(.85, 1, p));
    U.uStorm.value = ss(.4, .7, p); U.uFlood.value = ss(.62, .88, p);
  }, -1);
  return (<>
    <color attach="background" args={["#02040a"]} />
    <Stars radius={60} depth={40} count={4000} factor={3} fade />
    <EarthModel U={U} /><GlobalOcean U={U} /><TectonicEffects U={U} /><SeismicActivity U={U} />
    <OceanCurrents U={U} /><PlanetaryWaves U={U} /><FloodedContinents U={U} />
    <StormSystems U={U} /><Atmosphere U={U} />
    <CinematicCamera sim={sim} U={U} />
  </>);
}

/* ───────────────────────── page component ───────────────────────── */

export default function EarthquakeOceanApocalypse() {
  const root = useRef(null), bar = useRef(null), sim = useRef({ t: 0, p: 0 }).current;
  const [idx, setIdx] = useState(0);
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current, start: "top top", end: "+=800%", pin: true, scrub: true, // 100vh + 800vh = 900vh
        onUpdate: (s) => {
          sim.t = s.progress; bar.current.style.transform = `scaleX(${s.progress})`;
        },
      });
    }, root);
    return () => ctx.revert();
  }, [sim]);
  return (
    <section ref={root} className="relative h-screen w-full overflow-hidden bg-black text-slate-200">
      <Canvas dpr={[1, 2]} camera={{ fov: 38, near: 0.1, far: 200, position: [0, 0, 7] }} gl={{ antialias: true }}>
        <Scene sim={sim} />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-6 bottom-8 h-px bg-slate-500/30 md:inset-x-12">
        <div ref={bar} className="h-full origin-left bg-teal-300/70" style={{ transform: "scaleX(0)" }} />
      </div>
    </section>
  );
}